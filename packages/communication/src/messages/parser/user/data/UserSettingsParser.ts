import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class UserSettingsParser implements IMessageParser
{
    private _volumeSystem: number = 0;
    private _volumeFurni: number = 0;
    private _volumeTrax: number = 0;
    private _volumeSoundboard: number = 80;
    private _oldChat: boolean = false;
    private _roomInvites: boolean = false;
    private _cameraFollow: boolean = false;
    private _flags: number = 0;
    private _chatType: number = 0;
    private _onlineStatusVisible: boolean = true;
    private _friendsCanFollow: boolean = true;
    private _friendRequestsAllowed: boolean = true;
    private _wiredWhisperDisabled: boolean = false;
    private _chatMode: number = 0;
    private _chatBubbleWidth: number = 1;
    private _chatScrollSpeed: number = 1;
    private _onlineIndicatorPreference: number = 0;
    private _profileVisible: boolean = true;
    private _wiredMenuPreferences: string = '';
    private _volumeWired: number = 100;
    private _chatFontSize: number = -1;

    public flush(): boolean
    {
        this._volumeSystem = 0;
        this._volumeFurni = 0;
        this._volumeTrax = 0;
        this._volumeSoundboard = 80;
        this._oldChat = false;
        this._roomInvites = false;
        this._cameraFollow = false;
        this._flags = 0;
        this._chatType = 0;
        this._onlineStatusVisible = true;
        this._friendsCanFollow = true;
        this._friendRequestsAllowed = true;
        this._wiredWhisperDisabled = false;
        this._chatMode = 0;
        this._chatBubbleWidth = 1;
        this._chatScrollSpeed = 1;
        this._onlineIndicatorPreference = 0;
        this._profileVisible = true;
        this._wiredMenuPreferences = '';
        this._volumeWired = 100;
        this._chatFontSize = -1;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._volumeSystem = wrapper.readInt();
        this._volumeFurni = wrapper.readInt();
        this._volumeTrax = wrapper.readInt();
        this._oldChat = wrapper.readBoolean();
        this._roomInvites = wrapper.readBoolean();
        this._cameraFollow = wrapper.readBoolean();
        this._flags = wrapper.readInt();
        this._chatType = wrapper.readInt();
        this._onlineStatusVisible = wrapper.readBoolean();
        this._friendsCanFollow = wrapper.readBoolean();
        this._friendRequestsAllowed = wrapper.readBoolean();
        this._volumeSoundboard = wrapper.bytesAvailable ? wrapper.readInt() : 80;
        // Trailing per-user preferences (official UserSettings 3574 layout, each optional so an older
        // emulator that stops at the soundboard volume keeps the official defaults).
        this._wiredWhisperDisabled = wrapper.bytesAvailable ? wrapper.readBoolean() : false;
        this._chatMode = wrapper.bytesAvailable ? wrapper.readInt() : 0;
        this._chatBubbleWidth = wrapper.bytesAvailable ? wrapper.readInt() : 1;
        this._chatScrollSpeed = wrapper.bytesAvailable ? wrapper.readInt() : 1;
        this._onlineIndicatorPreference = wrapper.bytesAvailable ? wrapper.readInt() : 0;
        // Whether other users see the full extended profile; visible when the server does not say.
        this._profileVisible = wrapper.bytesAvailable ? wrapper.readBoolean() : true;
        // The wired menu preferences the server stored ("menu,inspect,playtest,showAll,style"), or ''.
        this._wiredMenuPreferences = wrapper.bytesAvailable ? wrapper.readString() : '';
        /* The WIRED volume (official `wiredVolume`); full volume when the server does not say. */
        this._volumeWired = wrapper.bytesAvailable ? wrapper.readInt() : 100;
        /* The chat text size, 0-4; -1 while the player never picked one or the server does not say. */
        this._chatFontSize = wrapper.bytesAvailable ? wrapper.readInt() : -1;

        return true;
    }

    public get volumeSystem(): number
    {
        return this._volumeSystem;
    }

    public get volumeFurni(): number
    {
        return this._volumeFurni;
    }

    public get volumeTrax(): number
    {
        return this._volumeTrax;
    }

    public get volumeSoundboard(): number
    {
        return this._volumeSoundboard;
    }

    /** The WIRED sample volume, 0-100 (100 when the server sends none). */
    public get volumeWired(): number
    {
        return this._volumeWired;
    }

    /** The chat text size (AIR chatFontSizeMode, 0-4), or -1 when none is stored. */
    public get chatFontSize(): number
    {
        return this._chatFontSize;
    }

    public get oldChat(): boolean
    {
        return this._oldChat;
    }

    public get roomInvites(): boolean
    {
        return this._roomInvites;
    }

    public get cameraFollow(): boolean
    {
        return this._cameraFollow;
    }

    public get flags(): number
    {
        return this._flags;
    }

    public get chatType(): number
    {
        return this._chatType;
    }

    public get onlineStatusVisible(): boolean
    {
        return this._onlineStatusVisible;
    }

    public get friendsCanFollow(): boolean
    {
        return this._friendsCanFollow;
    }

    public get friendRequestsAllowed(): boolean
    {
        return this._friendRequestsAllowed;
    }

    public get wiredWhisperDisabled(): boolean
    {
        return this._wiredWhisperDisabled;
    }

    public get chatMode(): number
    {
        return this._chatMode;
    }

    public get chatBubbleWidth(): number
    {
        return this._chatBubbleWidth;
    }

    public get chatScrollSpeed(): number
    {
        return this._chatScrollSpeed;
    }

    public get onlineIndicatorPreference(): number
    {
        return this._onlineIndicatorPreference;
    }

    public get profileVisible(): boolean
    {
        return this._profileVisible;
    }

    public get wiredMenuPreferences(): string
    {
        return this._wiredMenuPreferences;
    }
}
