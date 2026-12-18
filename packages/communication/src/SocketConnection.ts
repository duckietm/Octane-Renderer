import { ICodec, IConnection, IConnectionStateSnapshot, IMessageComposer, IMessageConfiguration, IMessageDataWrapper, IMessageEvent, IMessageParser, WebSocketEventEnum } from '@octane/api';
import { GetConfiguration } from '@octane/configuration';
import { GetEventDispatcher, OctaneEvent, OctaneEventType, ReconnectEvent } from '@octane/events';
import { OctaneLogger } from '@octane/utils';
import { EvaWireFormat, InvalidMessageLengthError } from './codec';
import { aesGcmDecrypt, aesGcmEncrypt, buildClientHello, deriveAesKey, deriveDirectionalKeys, deriveSharedSecret, DIRECTION_CLIENT_TO_SERVER, DIRECTION_SERVER_TO_CLIENT, DirectionalKeys, directionalNonce, exportPublicKeySpki, generateEphemeralKeyPair, importPublicKeySpki, importSigningPublicKeyFromBase64, NONCE_LEN, parseServerHello, randomNonce, readDirectionalNonce, SUBPROTOCOL_V2, verifyEphemeralSignature } from './crypto';
import { ConnectionStateStore } from './ConnectionStateStore';
import { IncomingHeader, MessageClassManager, PongMessageComposer } from './messages';
import { shouldReconnectAfterClose } from './socketClosePolicy';

type CryptoState = 'disabled' | 'awaiting_server_hello' | 'ready' | 'error';

/**
 * A socket the hotel page may open before the client script has loaded, left as `window.__octaneEarlySocket`.
 * The page records what happened to it until the client takes it over; `detach` removes the page's own listeners.
 */
export interface IEarlySocket
{
    url: string;
    socket: WebSocket;
    opened: boolean;
    closed: CloseEvent | null;
    errored: boolean;
    messages: ArrayBuffer[];
    detach: () => void;
}

export class SocketConnection implements IConnection
{
    private _socket: WebSocket | null = null;
    private _messages: MessageClassManager = new MessageClassManager();
    private _codec: ICodec = new EvaWireFormat();
    private _dataBuffer: ArrayBuffer = new ArrayBuffer(0);
    private _pendingChunks: Uint8Array[] = [];
    private _pendingBytes: number = 0;
    private _isReady: boolean = false;
    private _hasBeenReady: boolean = false;
    private _pendingClientMessages: IMessageComposer<unknown[]>[] = [];
    private _pendingServerMessages: IMessageDataWrapper[] = [];
    private _isAuthenticated: boolean = false;
    private _onOpenCallback: ((event: Event) => void) | null = null;
    private _onCloseCallback: ((event: Event) => void) | null = null;
    private _onErrorCallback: ((event: Event) => void) | null = null;
    private _onMessageCallback: ((event: Event) => void) | null = null;
    private _socketUrl: string | null = null;
    private _reconnectAttempt: number = 0;
    private _reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    private _connectTimer: ReturnType<typeof setTimeout> | null = null;
    private _isReconnecting: boolean = false;
    private _intentionalClose: boolean = false;
    private _wasAuthenticated: boolean = false;

    public static readonly MAX_RECONNECT_ATTEMPTS: number = 7;
    /** A socket still connecting after this long is given up on (firewall, dead proxy). */
    public static readonly CONNECT_TIMEOUT_MS: number = 10000;
    public static readonly BASE_RECONNECT_DELAY_MS: number = 1000;
    public static readonly MAX_RECONNECT_DELAY_MS: number = 30000;

    private readonly _connectionState = new ConnectionStateStore(SocketConnection.MAX_RECONNECT_ATTEMPTS);

    private _cryptoState: CryptoState = 'disabled';
    private _sessionKey: CryptoKey | null = null;
    /** Set when the server answered the version 2 subprotocol: a key and a counter per direction. */
    private _directional: { keys: DirectionalKeys, sendCounter: number, receiveCounter: number } | null = null;
    private _pendingEncryptedSends: ArrayBuffer[] = [];
    private _decryptChain: Promise<void> = Promise.resolve();
    private _encryptChain: Promise<void> = Promise.resolve();

    public init(socketUrl: string): void
    {
        if(!socketUrl || !socketUrl.length) return;

        this._socketUrl = socketUrl;
        this._intentionalClose = false;

        this.setConnectionState({
            phase: 'connecting',
            reconnectAttempt: 0,
            authenticated: false,
            closeCode: null,
            closeReason: '',
            disconnectReason: undefined
        });

        this.createSocket(socketUrl);
    }

    private createSocket(socketUrl: string): void
    {
        this._dataBuffer = new ArrayBuffer(0);
        this._pendingChunks = [];
        this._pendingBytes = 0;
        this._decryptChain = Promise.resolve();
        this._encryptChain = Promise.resolve();
        const cryptoEnabled = !!GetConfiguration().getValue<boolean>('crypto.ws.enabled', false);
        if(cryptoEnabled && !this.subtleCryptoAvailable())
        {
            OctaneLogger.error('[ws-crypto] crypto.ws.enabled=true but window.crypto.subtle is unavailable. '
                + 'This page must be served from a secure context - HTTPS, localhost, or 127.0.0.1. '
                + 'Current origin: ' + (typeof window !== 'undefined' ? window.location.origin : 'unknown'));
            this._cryptoState = 'error';
        }
        else
        {
            this._cryptoState = cryptoEnabled ? 'awaiting_server_hello' : 'disabled';
        }
        this._sessionKey = null;
        this._directional = null;
        this._pendingEncryptedSends = [];

        const early = this.takeEarlySocket(socketUrl);

        // Asking for the subprotocol is how this client offers version 2; an older server ignores it.
        if(early) this._socket = early.socket;
        else this._socket = (this._cryptoState === 'awaiting_server_hello') ? new WebSocket(socketUrl, [ SUBPROTOCOL_V2 ]) : new WebSocket(socketUrl);

        this._socket.binaryType = 'arraybuffer';
        this._onOpenCallback = () => this.onSocketOpened();
        this._onCloseCallback = (event: Event) => this.onSocketClosed(event as CloseEvent);
        this._onErrorCallback = () => this.onSocketError();
        this._onMessageCallback = (event: Event) => this.onSocketMessage((event as MessageEvent).data as ArrayBuffer);
        this._socket.addEventListener(WebSocketEventEnum.CONNECTION_OPENED, this._onOpenCallback);
        this._socket.addEventListener(WebSocketEventEnum.CONNECTION_CLOSED, this._onCloseCallback);
        this._socket.addEventListener(WebSocketEventEnum.CONNECTION_ERROR, this._onErrorCallback);
        this._socket.addEventListener(WebSocketEventEnum.CONNECTION_MESSAGE, this._onMessageCallback);

        this.startConnectTimeout(this._socket);

        if(early)
        {
            // What the socket did before it was taken over, replayed in order. No socket event can run before this
            // microtask, so an open socket opened before the listeners above were added and gets no second open.
            queueMicrotask(() =>
            {
                if(this._socket !== early.socket) return;

                if(early.opened || (early.socket.readyState === WebSocket.OPEN)) this.onSocketOpened();

                for(const message of early.messages) this.onSocketMessage(message);
            });
        }
    }

    /**
     * The page's early socket, when it is one this connection can use: the same address, still connecting or open,
     * and no encrypted session (that one offers a subprotocol the page cannot know). Taken once; one that cannot be
     * used is closed and a new socket is made as usual.
     */
    private takeEarlySocket(socketUrl: string): IEarlySocket | null
    {
        const holder = globalThis as { __octaneEarlySocket?: IEarlySocket };
        const early = holder.__octaneEarlySocket;

        if(!early) return null;

        delete holder.__octaneEarlySocket;

        try
        {
            early.detach?.();
        }
        catch
        {
            // The page's own listeners only record; one left behind does no harm.
        }

        const usable = (this._cryptoState === 'disabled')
            && !this._isReconnecting
            && !!early.socket
            && (early.url === socketUrl)
            && !early.closed
            && !early.errored
            && (early.socket.readyState <= WebSocket.OPEN);

        if(usable)
        {
            early.messages = Array.isArray(early.messages) ? early.messages : [];

            return early;
        }

        try
        {
            early.socket?.close();
        }
        catch
        {
            // Already closing.
        }

        return null;
    }

    private startConnectTimeout(socket: WebSocket): void
    {
        this.clearConnectTimeout();

        this._connectTimer = setTimeout(() =>
        {
            this._connectTimer = null;

            if((this._socket !== socket) || (socket.readyState !== WebSocket.CONNECTING)) return;

            OctaneLogger.warn('[SocketConnection] Connection timed out after ' + SocketConnection.CONNECT_TIMEOUT_MS + ' ms');

            // Closing a connecting socket fails it: the close event then counts as a failed attempt.
            socket.close();
        }, SocketConnection.CONNECT_TIMEOUT_MS);
    }

    private clearConnectTimeout(): void
    {
        if(!this._connectTimer) return;

        clearTimeout(this._connectTimer);
        this._connectTimer = null;
    }

    private subtleCryptoAvailable(): boolean
    {
        return typeof window !== 'undefined'
            && typeof window.crypto !== 'undefined'
            && typeof window.crypto.subtle !== 'undefined';
    }

    private onSocketMessage(data: ArrayBuffer): void
    {
        if(this._cryptoState === 'error')
        {
            this._intentionalClose = true;
            if(this._socket) this._socket.close();
            return;
        }

        if(this._cryptoState === 'awaiting_server_hello')
        {
            this.handleServerHello(data)
                .catch(err =>
                {
                    OctaneLogger.error('[ws-crypto] handshake failed', err);
                    this._cryptoState = 'error';
                    this._intentionalClose = true;
                    if(this._socket) this._socket.close();
                });
            return;
        }

        if(this._cryptoState === 'ready')
        {
            const frame = data;
            // A frame of a socket replaced while it waited belongs to the old connection and its keys.
            const socket = this._socket;

            this._decryptChain = this._decryptChain.then(async () =>
            {
                if((this._socket !== socket) || (this._cryptoState !== 'ready') || this._intentionalClose) return;

                try
                {
                    const plain = await this.decryptFrame(frame);

                    if(this._socket !== socket) return;

                    this.enqueueAndProcess(plain);
                }
                catch (err)
                {
                    if(this._socket !== socket) return;

                    OctaneLogger.error('[ws-crypto] decrypt failed', err);
                    this._cryptoState = 'error';
                    this._intentionalClose = true;
                    if(this._socket) this._socket.close();
                }
            });
            return;
        }

        this.enqueueAndProcess(data);
    }

    private enqueueAndProcess(data: ArrayBuffer): void
    {
        if(data && data.byteLength)
        {
            this._pendingChunks.push(new Uint8Array(data));
            this._pendingBytes += data.byteLength;
        }

        if(this._pendingBytes < 4) return;

        const messageLength = this.peekFirstMessageLength();

        if(!EvaWireFormat.isValidMessageLength(messageLength))
        {
            this.abortOnMalformedData(messageLength);

            return;
        }

        if(this._pendingBytes < (messageLength + 4)) return;

        this._dataBuffer = this.mergePendingChunks();
        this._pendingChunks = [];
        this._pendingBytes = 0;

        this.processReceivedData();

        const remainder = this._dataBuffer;
        this._dataBuffer = new ArrayBuffer(0);

        if(remainder && remainder.byteLength)
        {
            this._pendingChunks.push(new Uint8Array(remainder));
            this._pendingBytes = remainder.byteLength;
        }
    }

    private peekFirstMessageLength(): number
    {
        let value = 0;
        let read = 0;

        for(const chunk of this._pendingChunks)
        {
            for(let i = 0; (i < chunk.byteLength) && (read < 4); i++)
            {
                value = ((value << 8) | chunk[i]) >>> 0;
                read++;
            }

            if(read >= 4) break;
        }

        if(read < 4) return -1;

        return value | 0;
    }

    private mergePendingChunks(): ArrayBuffer
    {
        if(!this._pendingChunks.length) return new ArrayBuffer(0);

        if(this._pendingChunks.length === 1)
        {
            const only = this._pendingChunks[0];

            if((only.byteOffset === 0) && (only.byteLength === only.buffer.byteLength)) return only.buffer as ArrayBuffer;

            return only.buffer.slice(only.byteOffset, only.byteOffset + only.byteLength) as ArrayBuffer;
        }

        const merged = new Uint8Array(this._pendingBytes);
        let offset = 0;

        for(const chunk of this._pendingChunks)
        {
            merged.set(chunk, offset);
            offset += chunk.byteLength;
        }

        return merged.buffer;
    }

    private async handleServerHello(frame: ArrayBuffer): Promise<void>
    {
        // The handshake awaits several times; a reconnect in between replaces the socket, and the key worked out
        // for the old one must not be installed on, or answered through, the new one.
        const socket = this._socket;

        if(!socket) throw new Error('server_hello arrived without a socket');

        const { pubkeySpki: serverPubkeySpki, signature } = parseServerHello(frame);
        const signingRequired = !!GetConfiguration().getValue<boolean>('crypto.ws.signing.enabled', false);
        if(signingRequired)
        {
            if(!signature) throw new Error('crypto.ws.signing.enabled=true but server_hello had no signature');

            const signingPub = await this.getSigningPublicKey();
            const ok = await verifyEphemeralSignature(signingPub, signature, serverPubkeySpki);
            if(!ok) throw new Error('server_hello signature verification failed (MITM?)');
        }

        const serverPubkey = await importPublicKeySpki(serverPubkeySpki);
        const ourKeys = await generateEphemeralKeyPair();
        const ourPubkeySpki = await exportPublicKeySpki(ourKeys.publicKey);
        const shared = await deriveSharedSecret(ourKeys.privateKey, serverPubkey);
        const directional = (socket.protocol === SUBPROTOCOL_V2);
        // Without the subprotocol in the upgrade answer the session falls back to version 1, which a proxy can
        // force by dropping one header. A hotel whose server speaks version 2 can refuse that.
        if(!directional)
        {
            if(GetConfiguration().getValue<boolean>('crypto.ws.require_v2', false)) throw new Error('crypto.ws.require_v2=true but the server did not take ' + SUBPROTOCOL_V2);

            OctaneLogger.log('[ws-crypto] the server did not take ' + SUBPROTOCOL_V2 + ': using the version 1 session');
        }
        const sessionKey = directional ? null : await deriveAesKey(shared);
        const directionalKeys = directional ? await deriveDirectionalKeys(shared, serverPubkeySpki, ourPubkeySpki) : null;
        if(this._socket !== socket) return;

        this._sessionKey = sessionKey;
        this._directional = directionalKeys ? { keys: directionalKeys, sendCounter: 0, receiveCounter: 0 } : null;
        socket.send(buildClientHello(ourPubkeySpki));

        // The queued sends go on the chain before the state turns ready, so a send made from then on
        // queues behind them instead of overtaking them.
        const queued = this._pendingEncryptedSends;
        this._pendingEncryptedSends = [];
        for(const buf of queued) this.queueEncryptedSend(buf);
        this._cryptoState = 'ready';
    }

    /**
     * Encrypts and sends one packet after every packet queued before it. Each encryption is a
     * separate promise with no completion order, so sends started side by side could reach the
     * server reordered (SSO and UniqueID during the handshake, a move before a pickup).
     */
    private queueEncryptedSend(plaintext: ArrayBuffer): void
    {
        const socket = this._socket;

        this._encryptChain = this._encryptChain
            .then(() => ((this._socket === socket) ? this.encryptAndSend(plaintext) : undefined))
            .catch(err => OctaneLogger.error('[ws-crypto] encrypt failed', err));
    }

    private _cachedSigningPublicKey: CryptoKey | null = null;
    private async getSigningPublicKey(): Promise<CryptoKey>
    {
        if(this._cachedSigningPublicKey) return this._cachedSigningPublicKey;

        const pinned = GetConfiguration().getValue<string>('crypto.ws.signing.public_key', '');
        if(pinned)
        {
            this._cachedSigningPublicKey = await importSigningPublicKeyFromBase64(pinned);
            return this._cachedSigningPublicKey;
        }

        const endpointTemplate = GetConfiguration().getValue<string>('login.server_key.endpoint', '/api/auth/server-key');
        const endpoint = GetConfiguration().interpolate(endpointTemplate);
        const resp = await fetch(endpoint, { credentials: 'include' });
        if(!resp.ok) throw new Error(`server-key fetch failed: HTTP ${ resp.status }`);
        const payload = await resp.json();
        const b64 = typeof payload?.publicKey === 'string' ? payload.publicKey : '';
        if(!b64) throw new Error('server-key response missing publicKey');
        this._cachedSigningPublicKey = await importSigningPublicKeyFromBase64(b64);
        return this._cachedSigningPublicKey;
    }

    private async decryptFrame(frame: ArrayBuffer): Promise<ArrayBuffer>
    {
        if(frame.byteLength < NONCE_LEN + 16) throw new Error('encrypted frame too short');
        const nonce = new Uint8Array(frame.slice(0, NONCE_LEN));
        const ct = frame.slice(NONCE_LEN);

        if(this._directional)
        {
            // Version 2: only the server's next frame is accepted, so a replayed, reordered or reflected one is not.
            const { direction, counter } = readDirectionalNonce(nonce);
            if(direction !== DIRECTION_SERVER_TO_CLIENT) throw new Error('encrypted frame of the wrong direction');
            if(counter !== this._directional.receiveCounter) throw new Error(`encrypted frame ${ counter }, expected ${ this._directional.receiveCounter }`);

            const plain = await aesGcmDecrypt(this._directional.keys.receive, nonce, ct);
            this._directional.receiveCounter++;

            return plain;
        }

        if(!this._sessionKey) throw new Error('encrypted frame without a session key');

        return aesGcmDecrypt(this._sessionKey, nonce, ct);
    }

    private async encryptAndSend(plaintext: ArrayBuffer): Promise<void>
    {
        if(!this._sessionKey && !this._directional) return;
        const directional = this._directional;
        // The counter moves only once the packet is encrypted: a failed encryption used to leave a gap, and the
        // server, which wants the next counter, closed the session at the following packet. Sends run one at a
        // time on the encrypt chain, and a packet that failed was never sent, so its nonce is not reused on the wire.
        const counter = directional ? directional.sendCounter : 0;
        const nonce = directional ? directionalNonce(DIRECTION_CLIENT_TO_SERVER, counter) : randomNonce();
        const key = directional ? directional.keys.send : this._sessionKey;
        // Thrown, not skipped: the encrypt chain logs it as before instead of dropping the packet unseen.
        if(!key) throw new Error('encrypt without a session key');
        const ct = await aesGcmEncrypt(key, nonce, plaintext);
        if(directional) directional.sendCounter = counter + 1;
        const framed = new Uint8Array(NONCE_LEN + ct.byteLength);
        framed.set(nonce, 0);
        framed.set(new Uint8Array(ct), NONCE_LEN);
        if(this._socket && this._socket.readyState === WebSocket.OPEN) this._socket.send(framed.buffer);
    }

    private onSocketOpened(): void
    {
        this.clearConnectTimeout();

        if(this._isReconnecting)
        {
            // The attempt counter resets on login, not here: a server that accepts the socket and
            // then drops it would otherwise be retried forever.
            this._isReconnecting = false;

            this.setConnectionState({ phase: 'reauthenticating', reconnectAttempt: 0, authenticated: false });

            GetEventDispatcher().dispatchEvent(new OctaneEvent(OctaneEventType.SOCKET_RECONNECTED));
        }
        else
        {
            this.setConnectionState({ phase: 'authenticating', authenticated: false });
            GetEventDispatcher().dispatchEvent(new OctaneEvent(OctaneEventType.SOCKET_OPENED));
        }
    }

    private onSocketClosed(event: CloseEvent): void
    {
        OctaneLogger.log('[SocketConnection] Socket closed, code: ' + (event?.code ?? 'unknown') + ', reason: ' + (event?.reason || 'none'));

        const code = event?.code ?? 0;
        const closeReason = event?.reason || '';
        const hadAuthenticatedSession = this._isAuthenticated || this._wasAuthenticated;

        if(!shouldReconnectAfterClose(code, this._intentionalClose))
        {
            this._isAuthenticated = false;
            this._isReady = false;

            this.setConnectionState({
                phase: (!this._intentionalClose && hadAuthenticatedSession) ? 'failed' : 'disconnected',
                authenticated: false,
                closeCode: code,
                closeReason
            });

            GetEventDispatcher().dispatchEvent(new OctaneEvent(OctaneEventType.SOCKET_CLOSED));
            return;
        }

        if(this._isAuthenticated) this._wasAuthenticated = true;

        this._isAuthenticated = false;
        this._isReady = false;
        this._pendingClientMessages = [];
        this._pendingServerMessages = [];

        this.setConnectionState({
            phase: 'reconnecting',
            authenticated: false,
            closeCode: code,
            closeReason
        });

        this.attemptReconnect();
    }

    private onSocketError(): void
    {
        if(this._isReconnecting)
        {
            return;
        }

        if(!this._wasAuthenticated && !this._isAuthenticated)
        {
            GetEventDispatcher().dispatchEvent(new OctaneEvent(OctaneEventType.SOCKET_ERROR));
        }
    }

    private attemptReconnect(): void
    {
        if(this._reconnectAttempt >= SocketConnection.MAX_RECONNECT_ATTEMPTS)
        {
            this._isReconnecting = false;
            this._wasAuthenticated = false;

            this.setConnectionState({
                phase: 'failed',
                reconnectAttempt: this._reconnectAttempt,
                authenticated: false
            });

            GetEventDispatcher().dispatchEvent(new ReconnectEvent(
                OctaneEventType.SOCKET_RECONNECT_FAILED,
                this._reconnectAttempt,
                SocketConnection.MAX_RECONNECT_ATTEMPTS
            ));

            GetEventDispatcher().dispatchEvent(new OctaneEvent(OctaneEventType.SOCKET_CLOSED));

            return;
        }

        this._isReconnecting = true;
        this._reconnectAttempt++;

        this.setConnectionState({
            phase: 'reconnecting',
            reconnectAttempt: this._reconnectAttempt,
            authenticated: false
        });

        const delay = Math.min(
            SocketConnection.BASE_RECONNECT_DELAY_MS * Math.pow(2, this._reconnectAttempt - 1) + Math.random() * 1000,
            SocketConnection.MAX_RECONNECT_DELAY_MS
        );

        GetEventDispatcher().dispatchEvent(new ReconnectEvent(
            OctaneEventType.SOCKET_RECONNECTING,
            this._reconnectAttempt,
            SocketConnection.MAX_RECONNECT_ATTEMPTS
        ));

        this._reconnectTimer = setTimeout(() =>
        {
            this._reconnectTimer = null;

            this.cleanupSocket();

            if(!this._socketUrl) return;

            this.createSocket(this._socketUrl);
        }, delay);
    }

    private cleanupSocket(): void
    {
        this.clearConnectTimeout();

        if(!this._socket) return;

        if(this._onOpenCallback) this._socket.removeEventListener(WebSocketEventEnum.CONNECTION_OPENED, this._onOpenCallback);
        if(this._onCloseCallback) this._socket.removeEventListener(WebSocketEventEnum.CONNECTION_CLOSED, this._onCloseCallback);
        if(this._onErrorCallback) this._socket.removeEventListener(WebSocketEventEnum.CONNECTION_ERROR, this._onErrorCallback);
        if(this._onMessageCallback) this._socket.removeEventListener(WebSocketEventEnum.CONNECTION_MESSAGE, this._onMessageCallback);

        if(this._socket.readyState === WebSocket.OPEN || this._socket.readyState === WebSocket.CONNECTING)
        {
            try
            {
                this._socket.close();
            }
            catch (e)
            {}
        }

        this._socket = null;
        this._onOpenCallback = null;
        this._onCloseCallback = null;
        this._onErrorCallback = null;
        this._onMessageCallback = null;
    }

    public dispose(): void
    {
        this._intentionalClose = true;

        this.clearConnectTimeout();

        if(this._reconnectTimer)
        {
            clearTimeout(this._reconnectTimer);
            this._reconnectTimer = null;
        }

        this._isReconnecting = false;
        this._reconnectAttempt = 0;
        this._wasAuthenticated = false;
        this._isAuthenticated = false;
        this._isReady = false;
        this._hasBeenReady = false;

        this.cleanupSocket();

        this._pendingClientMessages = [];
        this._pendingServerMessages = [];
        this._pendingChunks = [];
        this._pendingBytes = 0;
        this._dataBuffer = new ArrayBuffer(0);
        this._decryptChain = Promise.resolve();

        this.setConnectionState({
            phase: 'disconnected',
            reconnectAttempt: 0,
            authenticated: false,
            closeCode: null,
            closeReason: '',
            disconnectReason: undefined
        });
    }

    /**
     * The server said why it is ending the session (ban, login elsewhere, logout, closing).
     * Reconnecting would only be refused or kick the other session, so the socket closes for good.
     */
    public serverDisconnected(reason: number): void
    {
        this._intentionalClose = true;

        if(this._reconnectTimer)
        {
            clearTimeout(this._reconnectTimer);
            this._reconnectTimer = null;
        }

        this._isReconnecting = false;

        this.setConnectionState({ disconnectReason: reason });

        const socket = this._socket;

        // Still open: its close event ends the session (no reconnect, as the close is intentional).
        if(socket && ((socket.readyState === WebSocket.OPEN) || (socket.readyState === WebSocket.CONNECTING)))
        {
            socket.close();

            return;
        }

        // Already closed (the reason was still being decrypted): end it here instead of reconnecting.
        this._isAuthenticated = false;
        this._isReady = false;

        this.setConnectionState({ phase: 'disconnected', reconnectAttempt: 0, authenticated: false });

        GetEventDispatcher().dispatchEvent(new OctaneEvent(OctaneEventType.SOCKET_CLOSED));
    }

    public ready(): void
    {
        if(this._isReady) return;

        this._isReady = true;
        this._hasBeenReady = true;

        if(this._pendingServerMessages && this._pendingServerMessages.length) this.processWrappers(...this._pendingServerMessages);

        if(this._pendingClientMessages && this._pendingClientMessages.length) this.send(...this._pendingClientMessages);

        this._pendingServerMessages = [];
        this._pendingClientMessages = [];
    }

    public authenticated(): void
    {
        this._isAuthenticated = true;
        this._reconnectAttempt = 0;
        this.setConnectionState({
            phase: 'connected',
            reconnectAttempt: 0,
            authenticated: true,
            closeCode: null,
            closeReason: ''
        });
    }

    private setConnectionState(patch: Partial<IConnectionStateSnapshot>): void
    {
        if(!this._connectionState.update(patch)) return;

        GetEventDispatcher().dispatchEvent(new OctaneEvent(OctaneEventType.CONNECTION_STATE_CHANGED));
    }

    public send(...composers: IMessageComposer<unknown[]>[]): boolean
    {
        if(!composers) return false;

        composers = [...composers];

        if(this._isAuthenticated && !this._isReady)
        {
            // The pong answers a ping that was let through while the hotel loads.
            const held = composers.filter(composer => !(composer instanceof PongMessageComposer));

            this._pendingClientMessages.push(...held);

            if(held.length === composers.length) return false;

            composers = composers.filter(composer => (composer instanceof PongMessageComposer));
        }

        for(const composer of composers)
        {
            if(!composer) continue;

            const header = this._messages.getComposerId(composer);

            if(header === -1)
            {
                OctaneLogger.packets('Unknown Composer', composer.constructor.name);

                continue;
            }

            const message = composer.getMessageArray();
            const encoded = this._codec.encode(header, message);

            if(!encoded)
            {
                OctaneLogger.packets('Encoding Failed', composer.constructor.name);

                continue;
            }

            OctaneLogger.packets('OutgoingComposer', header, composer.constructor.name, message);

            this.write(encoded.getBuffer());
        }

        return true;
    }

    private write(buffer: ArrayBuffer): void
    {
        if(!this._socket || this._socket.readyState !== WebSocket.OPEN) return;

        if(this._cryptoState === 'disabled')
        {
            this._socket.send(buffer);
            return;
        }

        if(this._cryptoState === 'ready')
        {
            this.queueEncryptedSend(buffer);
            return;
        }

        if(this._cryptoState === 'awaiting_server_hello')
        {
            this._pendingEncryptedSends.push(buffer);
            return;
        }
    }

    public processReceivedData(): void
    {
        try
        {
            this.processData();
        }

        catch (err)
        {
            if(err instanceof InvalidMessageLengthError)
            {
                this.abortOnMalformedData(err.length);

                return;
            }

            OctaneLogger.error(err);
        }
    }

    /** The stream can't be read past a bad length: drop it and close, so the reconnect path takes over. */
    private abortOnMalformedData(length: number): void
    {
        OctaneLogger.error('[SocketConnection] Malformed message length ' + length + ', closing the connection');

        this._dataBuffer = new ArrayBuffer(0);
        this._pendingChunks = [];
        this._pendingBytes = 0;

        if(this._socket && (this._socket.readyState === WebSocket.OPEN)) this._socket.close(4000, 'Malformed message');
    }

    private processData(): void
    {
        const wrappers = this.splitReceivedMessages();

        if(!wrappers || !wrappers.length) return;

        if(this._isAuthenticated && !this._isReady)
        {
            this.holdUntilReady(wrappers);

            return;
        }

        this.processWrappers(...wrappers);
    }

    private processWrappers(...wrappers: IMessageDataWrapper[]): void
    {
        if(!wrappers || !wrappers.length) return;

        for(let index = 0; index < wrappers.length; index++)
        {
            const wrapper = wrappers[index];

            if(!wrapper) continue;

            this.processWrapper(wrapper);

            // Authentication can complete mid-batch: the rest waits for ready(), like processData does.
            if(this._isAuthenticated && !this._isReady)
            {
                this.holdUntilReady(wrappers.slice(index + 1));

                return;
            }
        }
    }

    private processWrapper(wrapper: IMessageDataWrapper): void
    {
        const messages = this.getMessagesForWrapper(wrapper);

        if(!messages || !messages.length) return;

        OctaneLogger.packets('IncomingMessage', wrapper.header, messages[0].constructor.name, messages[0].parser);

        this.handleMessages(...messages);
    }

    // Messages the connection itself answers are not held: the hotel can log in while it is still
    // loading, and an unanswered ping or an unread disconnect reason would end that session.
    private static PASS_THROUGH_HEADERS: ReadonlySet<number> = new Set([ IncomingHeader.CLIENT_PING, IncomingHeader.DISCONNECT_REASON ]);

    private holdUntilReady(wrappers: IMessageDataWrapper[]): void
    {
        if(!this._pendingServerMessages) this._pendingServerMessages = [];

        for(const wrapper of wrappers)
        {
            if(!wrapper) continue;

            if(SocketConnection.PASS_THROUGH_HEADERS.has(wrapper.header)) this.processWrapper(wrapper);
            else this._pendingServerMessages.push(wrapper);
        }
    }

    private splitReceivedMessages(): IMessageDataWrapper[] | null
    {
        if(!this._dataBuffer || !this._dataBuffer.byteLength) return null;

        return this._codec.decode(this);
    }

    private getMessagesForWrapper(wrapper: IMessageDataWrapper): IMessageEvent[] | null
    {
        if(!wrapper) return null;

        const events = this._messages.getEvents(wrapper.header);

        if(!events || !events.length)
        {
            OctaneLogger.packets('IncomingMessage', wrapper.header, 'UNREGISTERED', wrapper);

            return null;
        }

        try
        {
            const parser = new (events[0].parserClass as new () => IMessageParser)();

            if(!parser || !parser.flush() || !parser.parse(wrapper)) return null;

            for(const event of events) (event.parser = parser);
        }

        catch (e)
        {
            // The header names the packet in a minified build too (the class name does not): the server's composer with this id
            // writes something other than what this parser reads, usually a server and a renderer from different releases.
            OctaneLogger.error(`Error parsing message ${ wrapper.header } (${ events[0].constructor.name })`, e);

            return null;
        }

        return events;
    }

    private handleMessages(...messages: IMessageEvent[]): void
    {
        messages = [...messages];

        for(const message of messages)
        {
            if(!message) continue;

            message.connection = this;

            // One failing handler must not drop the rest of the batch.
            try
            {
                if(message.callBack) message.callBack(message);
            }

            catch (err)
            {
                OctaneLogger.error('Error handling message', err, message.constructor.name);
            }
        }
    }

    public registerMessages(configuration: IMessageConfiguration): void
    {
        if(!configuration) return;

        this._messages.registerMessages(configuration);
    }

    public addMessageEvent(event: IMessageEvent): void
    {
        if(!event || !this._messages) return;

        this._messages.registerMessageEvent(event);
    }

    public removeMessageEvent(event: IMessageEvent): void
    {
        if(!event || !this._messages) return;

        this._messages.removeMessageEvent(event);
    }

    /** Whether the client has released held messages at least once, i.e. its handlers are registered. */
    public get hasBeenReady(): boolean
    {
        return this._hasBeenReady;
    }

    public get isAuthenticated(): boolean
    {
        return this._isAuthenticated;
    }

    public get connectionState(): Readonly<IConnectionStateSnapshot>
    {
        return this._connectionState.snapshot;
    }

    public get isReconnecting(): boolean
    {
        return this._isReconnecting;
    }

    public get wasAuthenticated(): boolean
    {
        return this._wasAuthenticated;
    }

    public get dataBuffer(): ArrayBuffer
    {
        return this._dataBuffer;
    }

    public set dataBuffer(buffer: ArrayBuffer)
    {
        this._dataBuffer = buffer;
    }
}
