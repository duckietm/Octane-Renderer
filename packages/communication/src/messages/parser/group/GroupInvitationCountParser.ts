import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** The number of pending group invitations (AIR 1937): int pendingCount. The server pushes it after login. */
export class GroupInvitationCountParser implements IMessageParser
{
    private _pendingCount: number = 0;

    public flush(): boolean
    {
        this._pendingCount = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._pendingCount = Math.max(0, wrapper.readInt());

        return true;
    }

    public get pendingCount(): number
    {
        return this._pendingCount;
    }
}
