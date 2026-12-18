import { IRoomInstance, IRoomObjectController, IRoomRenderingCanvas } from '../../room';
import { IVector3D } from '../../utils';
import { ISelectedRoomObjectData } from './ISelectedRoomObjectData';
import { IObjectData } from './object';
import { IFurnitureStackingHeightMap, ILegacyWallGeometry, IRoomAreaSelectionManager, ITileObjectMap } from './utils';

export interface IRoomEngineServices
{
    getRoomInstance(roomId: number): IRoomInstance | null;
    getActiveRoomInstanceRenderingCanvas(): IRoomRenderingCanvas | null;
    addRoomInstanceFloorHole(roomId: number, objectId: number): void;
    removeRoomInstanceFloorHole(roomId: number, objectId: number): void;
    getSelectedRoomObjectData(roomId: number): ISelectedRoomObjectData | null;
    setSelectedRoomObjectData(roomId: number, data: ISelectedRoomObjectData | null): void;
    getPlacedRoomObjectData(roomId: number): ISelectedRoomObjectData | null;
    setPlacedRoomObjectData(roomId: number, data: ISelectedRoomObjectData): void;
    getLegacyWallGeometry(roomId: number): ILegacyWallGeometry | null;
    getFurnitureStackingHeightMap(roomId: number): IFurnitureStackingHeightMap | null;
    getRoomObject(roomId: number, objectId: number, category: number): IRoomObjectController | null;
    getRoomObjectByIndex(roomId: number, index: number, category: number): IRoomObjectController | null;
    getRoomObjectCategoryForType(type: string | null): number;
    getRoomObjectCursor(roomId: number): IRoomObjectController | null;
    getRoomObjectSelectionArrow(roomId: number): IRoomObjectController | null;
    addRoomObjectUser(roomId: number, objectId: number, location: IVector3D | null, direction: IVector3D | null, headDirection: number, type: number, figure: string | null): boolean;
    addFurnitureFloor(roomId: number, id: number, typeId: number, location: IVector3D | null, direction: IVector3D | null, state: number, objectData: IObjectData | null, extra?: number, expires?: number, usagePolicy?: number, ownerId?: number, ownerName?: string | null, synchronized?: boolean, realRoomObject?: boolean, sizeZ?: number, allowStack?: boolean, allowSit?: boolean, allowLay?: boolean, allowWalk?: boolean, dimensionsX?: number, dimensionsY?: number, teleportTargetId?: number): boolean;
    addFurnitureFloorByTypeName(roomId: number, id: number, typeName: string, location: IVector3D, direction: IVector3D, state: number, objectData: IObjectData, extra?: number, expires?: number, usagePolicy?: number, ownerId?: number, ownerName?: string | null, synchronized?: boolean, realRoomObject?: boolean, sizeZ?: number, allowStack?: boolean, allowSit?: boolean, allowLay?: boolean, allowWalk?: boolean, dimensionsX?: number, dimensionsY?: number, teleportTargetId?: number): boolean;
    addFurnitureWall(roomId: number, id: number, typeId: number, location: IVector3D | null, direction: IVector3D | null, state: number, extra: string | null, expires?: number, usagePolicy?: number, ownerId?: number, ownerName?: string | null, realRoomObject?: boolean, allowStack?: boolean, allowSit?: boolean, allowLay?: boolean, allowWalk?: boolean, dimensionsX?: number, dimensionsY?: number, teleportTargetId?: number): boolean;
    removeRoomObjectFloor(roomId: number, objectId: number, userId?: number, dispatchToWiredHandler?: boolean): void;
    removeRoomObjectWall(roomId: number, objectId: number, userId?: number): void;
    removeRoomObjectUser(roomId: number, objectId: number): void;
    loadRoomObjectBadgeImage(roomId: number, objectId: number, objectCategory: number, badgeId: string, groupBadge?: boolean): void;
    updateRoomObjectMask(roomId: number, objectId: number, visible?: boolean): void;
    setObjectMoverIconSprite(objectId: number, category: number, useObjectImage: boolean, instanceData?: string | null, stuffData?: IObjectData | null, state?: number, frameNumber?: number, posture?: string | null): void;
    setObjectMoverIconSpriteVisible(visible: boolean): void;
    updateMousePointer(type: string, objectId: number, objectType: string | null): void;
    removeObjectMoverIconSprite(): void;
    getRoomTileObjectMap(roomId: number): ITileObjectMap | null;
    isPlayingGame(): boolean;
    readonly activeRoomHasFreeFurniMovementsMode: boolean;
    activeRoomId: number;
    isDecorating: boolean;
    moveBlocked: boolean;
    /** AIR "Click through avatars": a plain click on a player goes to what is under the avatar. Off by default. */
    avatarClickThrough: boolean;
    readonly wiredClickUserOption: number;
    readonly wiredClickFurniOption: number;
    /** The wired cinematic camera controls the active room and clicks pass through room units. */
    readonly cinematicClickThroughUsers: boolean;
    /** The wired cinematic camera controls the active room and clicks pass through floor and wall furni. */
    readonly cinematicClickThroughFurni: boolean;
    /** The wired cinematic camera controls the active room and the viewer may not walk. */
    readonly cinematicWalkBlocked: boolean;
    isAreaSelectionMode(): boolean;
    whereYouClickIsWhereYouGo(): boolean;
    areaSelectionManager: IRoomAreaSelectionManager;
}
