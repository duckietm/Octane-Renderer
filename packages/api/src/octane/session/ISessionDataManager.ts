import { Texture } from 'pixi.js';
import { IFurnitureData } from './IFurnitureData';
import { IGroupInformationManager } from './IGroupInformationManager';
import { IBlockedUsersManager } from './IBlockedUsersManager';
import { IIgnoredUsersManager } from './IIgnoredUsersManager';
import { IProductData } from './IProductData';
import { IUserDataSnapshot } from './IUserDataSnapshot';

export interface ISessionDataManager
{
    init(): Promise<void>;
    getAllFurnitureData(): IFurnitureData[];
    mergeFurnitureDataFromUrl(url: string): Promise<IFurnitureData[]>;
    applyFurnitureDataOverrides(url: string): Promise<void>;
    clearFurnitureDataOverrides(): void;
    getFloorItemData(id: number): IFurnitureData | null;
    getFloorItemDataByName(name: string): IFurnitureData | null;
    getWallItemData(id: number): IFurnitureData | null;
    getWallItemDataByName(name: string): IFurnitureData | null;
    getProductData(type: string): IProductData | undefined;
    getBadgeUrl(name: string): string | null;
    getGroupBadgeUrl(name: string): string | null;
    getBadgeImage(name: string): Texture | null;
    /** Asks the server for the tags; they arrive with UserTagsMessageEvent. */
    getUserTags(roomUnitId: number): void;
    loadBadgeImage(name: string): string | null;
    /** `allowServerImage` false draws the badge here even with a badge imager (badge editor previews). */
    getGroupBadgeImage(name: string, allowServerImage?: boolean): Texture | null;
    /** One image URL per group badge for the interface; null until BadgeImageReadyEvent says it is ready. */
    getGroupBadgeImageUrl(name: string, allowServerImage?: boolean): string | null;
    loadGroupBadgeImage(name: string): string | null;
    hasSecurity(level: number): boolean;
    hasPermission(key: string, fallbackLevel: number): boolean;
    giveRespect(userId: number): void;
    refundRespect(): void;
    givePetRespect(petId: number): void;
    sendSpecialCommandMessage(text: string, styleId?: number): void;
    ignoreUser(userId: number): void;
    unignoreUser(userId: number): void;
    isUserIgnored(userId: number): boolean;
    blockUser(userId: number): void;
    unblockUser(userId: number): void;
    isBlocked(userId: number): boolean;
    replenishRespect(): void;
    setFriendBarState(expanded: boolean): void;
    setRoomToolsState(expanded: boolean): void;
    setWiredUIWarningIgnored(ignored: boolean): void;
    getGroupBadge(groupId: number): string;
    userId: number;
    userName: string;
    figure: string;
    gender: string;
    realName: string;
    ignoredUsersManager: IIgnoredUsersManager;
    blockedUsersManager: IBlockedUsersManager;
    groupInformationManager: IGroupInformationManager;
    respectsReceived: number;
    respectsLeft: number;
    respectsPetLeft: number;
    respectReplenishesLeft: number;
    maxRespectPerDay: number;
    canChangeName: boolean;
    clubLevel: number;
    securityLevel: number;
    isAmbassador: boolean;
    isEmailVerified: boolean;
    isSafetyLocked: boolean;
    isNoob: boolean;
    readonly isFirstLoginOfDay: boolean;
    isRealNoob: boolean;
    isSystemOpen: boolean;
    isSystemShutdown: boolean;
    isAuthenticHabbo: boolean;
    isModerator: boolean;
    isAnyRoomController: boolean;
    isCameraFollowDisabled: boolean;
    uiFlags: number;
    tags: string[];
    getUserDataSnapshot(): Readonly<IUserDataSnapshot>;
    /**
     * Referentially-stable view of the resolved permission map for
     * the current user. Invalidated by `USER_PERMISSIONS_UPDATED`.
     * Empty when the connected emulator doesn't ship the extended
     * `UserPermissionsMapComposer` (Arcturus ≥ 4.2.10).
     */
    getPermissionsSnapshot(): ReadonlyMap<string, number>;
}
