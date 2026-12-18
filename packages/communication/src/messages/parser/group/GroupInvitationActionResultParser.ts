import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { GroupSummaryData, readGroupSummary } from './GroupInvitationData';

/**
 * The answer to an invitation action (AIR 2354): int invitationId (0 for reject all), int groupId, int action
 * (0 accept, 1 reject, 2 cancel, 3 reject all), int resultCode (0 ok, else groups.result.N), bool invitationStillExists,
 * bool hasPendingCount [int pendingCount], bool hasGroup [GroupSummary].
 */
export class GroupInvitationActionResultParser implements IMessageParser
{
    private _invitationId: number = 0;
    private _groupId: number = 0;
    private _action: number = 0;
    private _resultCode: number = 0;
    private _invitationStillExists: boolean = false;
    private _pendingCount: number | null = null;
    private _group: GroupSummaryData | null = null;

    public flush(): boolean
    {
        this._invitationId = 0;
        this._groupId = 0;
        this._action = 0;
        this._resultCode = 0;
        this._invitationStillExists = false;
        this._pendingCount = null;
        this._group = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._invitationId = wrapper.readInt();
        this._groupId = wrapper.readInt();
        this._action = wrapper.readInt();
        this._resultCode = wrapper.readInt();
        this._invitationStillExists = wrapper.readBoolean();

        if(wrapper.readBoolean()) this._pendingCount = Math.max(0, wrapper.readInt());

        if(wrapper.readBoolean()) this._group = readGroupSummary(wrapper);

        return true;
    }

    public get invitationId(): number
    {
        return this._invitationId;
    }

    public get groupId(): number
    {
        return this._groupId;
    }

    public get action(): number
    {
        return this._action;
    }

    public get resultCode(): number
    {
        return this._resultCode;
    }

    public get invitationStillExists(): boolean
    {
        return this._invitationStillExists;
    }

    /** The new pending count, or null when the reply carries none. */
    public get pendingCount(): number | null
    {
        return this._pendingCount;
    }

    /** Fresh data of the group, or null when the reply carries none. */
    public get group(): GroupSummaryData | null
    {
        return this._group;
    }
}
