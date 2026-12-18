export interface IRoomUserData
{
    readonly roomIndex: number;
    activityPoints: number;
    /** Place on the total-badges leaderboard, -1 when unknown. */
    badgesRank: number;
    /** The user's role in the group of the room (AIR roomGroupRole): 0 not a member, 1 admin, 2 owner, 3 member. */
    roomGroupRole: number;
    background: number;
    stand: number;
    overlay: number;
    cardBackground: number;
    borderId: number;
    /** The avatar's pose in the profile picture: direction 0-7 (2 by default) and offset in pixels (0, 0). */
    avatarDirection: number;
    avatarOffsetX: number;
    avatarOffsetY: number;
    name: string;
    type: number;
    sex: string;
    figure: string;
    custom: string;
    nickIcon: string;
    prefixText: string;
    prefixColor: string;
    prefixIcon: string;
    prefixEffect: string;
    prefixFont: string;
    displayOrder: string;
    webID: number;
    groupId: number;
    groupName: string;
    groupStatus: number;
    ownerId: number;
    ownerName: string;
    rarityLevel: number;
    hasSaddle: boolean;
    isRiding: boolean;
    canBreed: boolean;
    canHarvest: boolean;
    canRevive: boolean;
    hasBreedingPermission: boolean;
    petLevel: number;
    botSkills: number[];
    isModerator: boolean;
    roomEntryMethod: string;
    roomEntryTeleportId: number;
}
