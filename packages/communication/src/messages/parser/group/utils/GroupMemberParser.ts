import { IMessageDataWrapper } from '@octane/api';

export class GroupRank
{
    public static readonly OWNER: number = 0;
    public static readonly ADMIN: number = 1;
    public static readonly MEMBER: number = 2;
    public static readonly REQUESTED: number = 3;
    public static readonly DELETED: number = 4;
    /** AIR 13: a member blocked by a group admin (same rank value the official client calls `blocked`). */
    public static readonly BLOCKED: number = 4;
    /** AIR group invitations: a user with a pending invitation (guild members search level 4); the row ends with its invitation id. */
    public static readonly INVITED: number = 5;
}

export class GroupMemberParser
{
    private _rank: number = -1;
    private _id: number = 0;
    private _name: string = '';
    private _figure: string = '';
    private _joinedAt: string = '';
    private _invitationId: number = 0;

    constructor(wrapper: IMessageDataWrapper)
    {
        if(!wrapper) throw new Error('invalid_wrapper');

        this.flush();
        this.parse(wrapper);
    }

    public flush(): boolean
    {
        this._rank = -1;
        this._id = 0;
        this._name = '';
        this._figure = '';
        this._joinedAt = '';
        this._invitationId = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._rank = wrapper.readInt();
        this._id = wrapper.readInt();
        this._name = wrapper.readString();
        this._figure = wrapper.readString();
        this._joinedAt = wrapper.readString();

        if(this._rank === GroupRank.INVITED) this._invitationId = wrapper.readInt();

        return true;
    }

    public get id(): number
    {
        return this._id;
    }

    public get name(): string
    {
        return this._name;
    }

    public get figure(): string
    {
        return this._figure;
    }

    public get rank(): number
    {
        return this._rank;
    }

    public get joinedAt(): string
    {
        return this._joinedAt;
    }

    /** Only for an invited row (rank 5): the invitation to cancel with 2411, else 0. */
    public get invitationId(): number
    {
        return this._invitationId;
    }
}
