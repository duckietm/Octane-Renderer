import { IMessageDataWrapper, IRoomModerationSettings } from '@octane/api';

export class RoomModerationSettings implements IRoomModerationSettings
{
    public static MODERATION_LEVEL_NONE: number = 0;
    public static MODERATION_LEVEL_USER_WITH_RIGHTS: number = 1;
    public static MODERATION_LEVEL_ALL: number = 2;
    public static MODERATION_LEVEL_GROUP_ADMINS: number = 4;
    public static MODERATION_LEVEL_GROUP_ADMINS_AND_RIGHTS: number = 5;

    private _allowMute: number;
    private _allowKick: number;
    private _allowBan: number;

    constructor(wrapper: IMessageDataWrapper)
    {
        this._allowMute = wrapper.readInt();
        this._allowKick = wrapper.readInt();
        this._allowBan = wrapper.readInt();
    }

    public get allowMute(): number
    {
        return this._allowMute;
    }

    public get allowKick(): number
    {
        return this._allowKick;
    }

    public get allowBan(): number
    {
        return this._allowBan;
    }
}
