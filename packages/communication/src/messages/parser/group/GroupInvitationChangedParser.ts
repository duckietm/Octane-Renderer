import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { GroupInvitationChangeType, GroupSummaryData, readGroupSummary } from './GroupInvitationData';

/**
 * A group invitation was added or removed (AIR 1022): int changeType (0 added, 1 removed), int invitationId,
 * int groupId, int pendingCount and, only when added, int roomId (0 = not from a room), GroupSummary,
 * int inviterId (0 = WIRED), string inviterName ('' = not shown).
 */
export class GroupInvitationChangedParser implements IMessageParser
{
    private _changeType: number = 0;
    private _invitationId: number = 0;
    private _groupId: number = 0;
    private _pendingCount: number = 0;
    private _roomId: number = 0;
    private _group: GroupSummaryData | null = null;
    private _inviterId: number = 0;
    private _inviterName: string = '';

    public flush(): boolean
    {
        this._changeType = 0;
        this._invitationId = 0;
        this._groupId = 0;
        this._pendingCount = 0;
        this._roomId = 0;
        this._group = null;
        this._inviterId = 0;
        this._inviterName = '';

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._changeType = wrapper.readInt();
        this._invitationId = wrapper.readInt();
        this._groupId = wrapper.readInt();
        this._pendingCount = Math.max(0, wrapper.readInt());

        if(this._changeType !== GroupInvitationChangeType.ADDED) return true;

        this._roomId = wrapper.readInt();
        this._group = readGroupSummary(wrapper);
        this._inviterId = wrapper.readInt();
        this._inviterName = wrapper.readString();

        return true;
    }

    public get changeType(): number
    {
        return this._changeType;
    }

    public get added(): boolean
    {
        return (this._changeType === GroupInvitationChangeType.ADDED);
    }

    public get invitationId(): number
    {
        return this._invitationId;
    }

    public get groupId(): number
    {
        return this._groupId;
    }

    public get pendingCount(): number
    {
        return this._pendingCount;
    }

    /** Only for an added invitation, else 0. */
    public get roomId(): number
    {
        return this._roomId;
    }

    /** Only for an added invitation, else null. */
    public get group(): GroupSummaryData | null
    {
        return this._group;
    }

    public get inviterId(): number
    {
        return this._inviterId;
    }

    public get inviterName(): string
    {
        return this._inviterName;
    }
}
