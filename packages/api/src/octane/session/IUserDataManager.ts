import { IRoomUserData } from './IRoomUserData';

export interface IUserDataManager
{
    getUserData(webID: number): IRoomUserData | null;
    getPetData(webID: number): IRoomUserData | null;
    getBotData(webID: number): IRoomUserData | null;
    getRentableBotData(webID: number): IRoomUserData | null;
    getDataByType(webID: number, type: number): IRoomUserData | null;
    getUserDataByIndex(roomIndex: number): IRoomUserData | null;
    getUserDataByName(name: string): IRoomUserData | null;
    updateUserData(data: IRoomUserData): void;
    removeUserData(roomIndex: number): void;
    getUserBadges(userId: number): string[];
    setUserBadges(userId: number, badges: string[]): void;
    updateFigure(roomIndex: number, figure: string, sex: string, hasSaddle: boolean, isRiding: boolean): void;
    updateName(roomIndex: number, name: string): void;
    updateMotto(roomIndex: number, custom: string): void;
    updateFavoriteGroup(roomIndex: number, groupId: number, groupName: string, groupStatus: number): void;
    updateNickIcon(roomIndex: number, nickIcon: string): void;
    updateCustomization(roomIndex: number, nickIcon: string, prefixText: string, prefixColor: string, prefixIcon: string, prefixEffect: string, prefixFont: string, displayOrder: string): void;
    updateBackground(roomIndex: number, background: number, stand: number, overlay: number, cardBackground?: number, borderId?: number): void;
    updateAvatarPose(roomIndex: number, direction: number, offsetX: number, offsetY: number): void;
    updateAchievementScore(roomIndex: number, score: number): void;
    updatePetLevel(roomIndex: number, level: number): void;
    updatePetBreedingStatus(roomIndex: number, canBreed: boolean, canHarvest: boolean, canRevive: boolean, hasBreedingPermission: boolean): void;
    requestPetInfo(id: number): void;
    /** Runs several updates and tells the room user list listeners once, after the last of them. */
    batchUpdates(run: () => void): void;

    /**
     * Returns the current room's user list as a referentially-stable
     * ReadonlyArray. The same array reference is returned across reads
     * until any user is added, removed, or has a tracked field updated
     * (figure / name / motto / nick icon / customization / background /
     * achievement score / pet level / breeding status). Mutations
     * dispatch `OctaneEventType.ROOM_USER_LIST_UPDATED` to signal
     * invalidation.
     *
     * The inner IRoomUserData objects keep the existing in-place
     * mutation semantics — they are NOT deep-cloned. Treat them as
     * snapshots-at-time-of-read; consumers should not retain individual
     * entries across invalidations.
     */
    getRoomUserListSnapshot(): ReadonlyArray<IRoomUserData>;
}
