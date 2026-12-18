import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/**
 * The answer to an invite (AIR 2326, for 2711 and 1451): int groupId, int userId, int resultCode
 * (0 sent, else groups.invite_friends.result.N; 12 = already invited, which the client treats as sent).
 */
export class GroupInvitationSentParser implements IMessageParser
{
    private _groupId: number = 0;
    private _userId: number = 0;
    private _resultCode: number = 0;

    public flush(): boolean
    {
        this._groupId = 0;
        this._userId = 0;
        this._resultCode = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._groupId = wrapper.readInt();
        this._userId = wrapper.readInt();
        this._resultCode = wrapper.readInt();

        return true;
    }

    public get groupId(): number
    {
        return this._groupId;
    }

    public get userId(): number
    {
        return this._userId;
    }

    public get resultCode(): number
    {
        return this._resultCode;
    }
}
