import { IMessageDataWrapper } from '@octane/api';

/** The lists of AIR's groups overview (GetGroupList 2562 / GroupListResult 9501). Only INVITATIONS is used today. */
export const GroupListType = {
    ALL: 0,
    OWNED: 1,
    ADMINISTRATED: 2,
    INVITATIONS: 3,
    TRENDING: 4,
    NEWEST: 5
} as const;

/** The player's role in a group as a group summary carries it (groups.role.N). */
export const GroupSummaryRole = {
    NONE: 0,
    MEMBER: 1,
    ADMIN: 2,
    OWNER: 3
} as const;

/** The answer of RespondGroupInvitation (187). */
export const GroupInvitationAnswer = {
    ACCEPT: 0,
    REJECT: 1
} as const;

/** The action a GroupInvitationActionResult (2354) answers. */
export const GroupInvitationAction = {
    ACCEPT: 0,
    REJECT: 1,
    CANCEL: 2,
    REJECT_ALL: 3
} as const;

/** The change a GroupInvitationChanged (1022) reports. */
export const GroupInvitationChangeType = {
    ADDED: 0,
    REMOVED: 1
} as const;

/** A group as the invitation and overview packets send it (AIR GroupSummary). */
export interface GroupSummaryData
{
    readonly groupId: number;
    readonly name: string;
    readonly description: string;
    readonly badgeCode: string;
    readonly memberCount: number;
    /** My role in the group: 0 none, 1 member, 2 admin, 3 owner. */
    readonly role: number;
    readonly homeRoomId: number;
}

/** A row of the groups overview; the trailing fields depend on the list type. */
export interface GroupListEntryData extends GroupSummaryData
{
    /** List 3 only, else 0. */
    readonly invitationId: number;
    /** List 3 only: 0 = invited by WIRED. */
    readonly inviterId: number;
    /** List 3 only: '' = inviter not shown. */
    readonly inviterName: string;
    /** List 4 only, else 0. */
    readonly trendingScore: number;
    /** List 5 only, else ''. */
    readonly creationDate: string;
}

/** Reads a GroupSummary: int groupId, string name, string description, string badgeCode, int memberCount, int role, int homeRoomId. */
export const readGroupSummary = (wrapper: IMessageDataWrapper): GroupSummaryData =>
{
    const groupId = wrapper.readInt();
    const name = wrapper.readString();
    const description = wrapper.readString();
    const badgeCode = wrapper.readString();
    const memberCount = wrapper.readInt();
    const role = wrapper.readInt();
    const homeRoomId = wrapper.readInt();

    return { groupId, name, description, badgeCode, memberCount, role, homeRoomId };
};

/** Reads a GroupSummary followed by the fields of the given list type. */
export const readGroupListEntry = (wrapper: IMessageDataWrapper, listType: number): GroupListEntryData =>
{
    const summary = readGroupSummary(wrapper);

    let invitationId = 0;
    let inviterId = 0;
    let inviterName = '';
    let trendingScore = 0;
    let creationDate = '';

    if(listType === GroupListType.INVITATIONS)
    {
        invitationId = wrapper.readInt();
        inviterId = wrapper.readInt();
        inviterName = wrapper.readString();
    }
    else if(listType === GroupListType.TRENDING)
    {
        trendingScore = wrapper.readInt();
    }
    else if(listType === GroupListType.NEWEST)
    {
        creationDate = wrapper.readString();
    }

    return { ...summary, invitationId, inviterId, inviterName, trendingScore, creationDate };
};
