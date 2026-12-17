import { describe, expect, it, vi } from 'vitest';
import { SocketConnection } from './SocketConnection';

type Internals = {
    _socket: object | null;
    _cryptoState: string;
    _decryptChain: Promise<void>;
    onSocketMessage(data: ArrayBuffer): void;
    decryptFrame(frame: ArrayBuffer): Promise<ArrayBuffer>;
    enqueueAndProcess(data: ArrayBuffer): void;
};

// A frame of the old socket still waiting in the decrypt chain was decrypted with the keys of the new connection:
// the decrypt failed, marked the crypto broken and closed the healthy new socket.
describe('SocketConnection decrypt after a reconnect', () =>
{
    it('drops frames of a socket that was replaced while they waited', async () =>
    {
        const internals = new SocketConnection() as unknown as Internals;
        let release: () => void = () => undefined;

        internals._socket = { close: vi.fn() };
        internals._cryptoState = 'ready';
        internals._decryptChain = new Promise<void>(resolve =>
        {
            release = resolve;
        });

        const decrypt = vi.spyOn(internals, 'decryptFrame').mockResolvedValue(new ArrayBuffer(0));
        const enqueue = vi.spyOn(internals, 'enqueueAndProcess').mockImplementation(() => undefined);

        internals.onSocketMessage(new Uint8Array([ 1 ]).buffer);

        // The reconnect: a new socket, already through its handshake.
        internals._socket = { close: vi.fn() };
        internals._cryptoState = 'ready';

        release();
        await internals._decryptChain;

        expect(decrypt).not.toHaveBeenCalled();
        expect(enqueue).not.toHaveBeenCalled();
        expect(internals._cryptoState).toBe('ready');
    });

    it('still decrypts frames of the current socket', async () =>
    {
        const internals = new SocketConnection() as unknown as Internals;

        internals._socket = { close: vi.fn() };
        internals._cryptoState = 'ready';

        const decrypt = vi.spyOn(internals, 'decryptFrame').mockResolvedValue(new ArrayBuffer(0));
        const enqueue = vi.spyOn(internals, 'enqueueAndProcess').mockImplementation(() => undefined);

        internals.onSocketMessage(new Uint8Array([ 1 ]).buffer);
        await internals._decryptChain;

        expect(decrypt).toHaveBeenCalledOnce();
        expect(enqueue).toHaveBeenCalledOnce();
    });
});
