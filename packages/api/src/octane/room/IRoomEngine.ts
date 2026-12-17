import { Container, Point, PointData, Rectangle, RenderTexture, Texture } from 'pixi.js';
import { IRoomGeometry, IRoomManager, IRoomObject, IRoomObjectController, IRoomRenderingCanvas } from '../../room';
import { IVector3D } from '../../utils';
import { IPetCustomPart } from '../session';
import { IGetImageListener } from './IGetImageListener';
import { IImageResult } from './IImageResult';
import { IPetColorResult } from './IPetColorResult';
import { IRoomObjectEventManager } from './IRoomObjectEventManager';
import { IObjectData, IRoomMapData, IRoomObjectVariableFxEntry } from './object';

export interface IRoomEngine
{
    init(): Promise<void>;
    setActiveRoomId(roomId: number): void;
    createRoomInstance(roomId: number, roomMap: IRoomMapData | null): void;
    destroyRoom(roomId: number): void;
    getRoomInstanceDisplay(roomId: number, id: number, width: number, height: number, scale: number): Container | null;
    // `isFlipForced` toggles the 180 degree room flip instead of zooming;
    // `isAnimated` passes a fractional scale through without snapping it.
    setRoomInstanceRenderingCanvasScale(roomId: number, canvasId: number, level: number, point?: PointData | null, offsetPoint?: PointData | null, isFlipForced?: boolean, isAnimated?: boolean): void;
    setRoomInstanceRenderingCanvasMask(roomId: number, canvasId: number, flag: boolean): void;
    getRoomInstanceRenderingCanvas(roomId: number, canvasId?: number): IRoomRenderingCanvas | null;
    getRoomInstanceRenderingCanvasOffset(roomId: number, canvasId?: number): Point | null;
    setRoomInstanceRenderingCanvasOffset(roomId: number, canvasId: number, point: Point): boolean;
    getRoomInstanceRenderingCanvasScale(roomId?: number, canvasId?: number): number;
    getRoomInstanceRenderingCanvasIsFlipped(roomId?: number, canvasId?: number): boolean;
    initializeRoomInstanceRenderingCanvas(roomId: number, canvasId: number, width: number, height: number): void;
    updateRoomInstancePlaneVisibility(roomId: number, wallVisible: boolean, floorVisible?: boolean): boolean;
    updateRoomInstancePlaneThickness(roomId: number, wallThickness: number, floorThickness: number): boolean;
    updateRoomInstancePlaneType(roomId: number, floorType?: string | null, wallType?: string | null, landscapeType?: string | null, forceUpdate?: boolean): boolean;
    updateAreaHide(roomId: number, furniId: number, on: boolean, rootX: number, rootY: number, width: number, length: number, invert: boolean): boolean;
    updateObjectRoomColor(roomId: number, color: number, light: number, backgroundOnly: boolean, keepLights?: boolean): boolean;
    getRoomInstanceGeometry(roomId: number, canvasId?: number): IRoomGeometry | null;
    getRoomInstanceVariable<T>(roomId: number, key: string): T | null;
    getTotalObjectsForManager(roomId: number, category: number): number;
    getRoomObject(roomId: number, objectId: number, category: number): IRoomObjectController | null;
    getRoomObjectByIndex(roomId: number, index: number, category: number): IRoomObjectController | null;
    removeRoomObjectFloor(roomId: number, objectId: number, userId?: number, dispatchToWiredHandler?: boolean): void;
    removeRoomObjectWall(roomId: number, objectId: number, userId?: number): void;
    removeRoomObjectUser(roomId: number, objectId: number): void;
    getRoomObjects(roomId: number, category: number): IRoomObject[];
    getRoomObjectCount(roomId: number, categoryId: number): number;
    getRoomObjectBoundingRectangle(roomId: number, objectId: number, category: number, canvasId: number): Rectangle | null;
    getRoomObjectScreenLocation(roomId: number, objectId: number, objectType: number, canvasId?: number): Point | null;
    getGenericRoomObjectImage(type: string | null, value: string | null, direction: IVector3D, scale: number, listener: IGetImageListener | null, bgColor?: number, extras?: string | null, objectData?: IObjectData | null, state?: number, frameCount?: number, posture?: string | null, originalId?: number): IImageResult | null;
    clearRoomObjectImageCache(type?: string | null): void;
    getFurnitureFloorIconUrl(typeId: number): string | null;
    getFurnitureFloorIcon(typeId: number, listener: IGetImageListener | null, extras?: string | null, objectData?: IObjectData | null): IImageResult | null;
    getFurnitureWallIconUrl(typeId: number, extra?: string | null): string | null;
    getFurnitureWallIcon(typeId: number, listener: IGetImageListener | null, extras?: string | null): IImageResult | null;
    updateRoomObjectWallLocation(roomId: number, objectId: number, location: IVector3D): boolean;
    addRoomObjectUser(roomId: number, objectId: number, location: IVector3D | null, direction: IVector3D | null, headDirection: number, type: number, figure: string | null): boolean;
    updateRoomObjectUserLocation(roomId: number, objectId: number, location: IVector3D | null, targetLocation: IVector3D | null, canStandUp?: boolean, baseY?: number, direction?: IVector3D | null, headDirection?: number, skipLocationFix?: boolean, isSlide?: boolean, duration?: number, anchorObject?: IRoomObjectController | null, anchorOffset?: IVector3D | null): boolean;
    addFurnitureFloor(roomId: number, id: number, typeId: number, location: IVector3D | null, direction: IVector3D | null, state: number, objectData: IObjectData | null, extra?: number, expires?: number, usagePolicy?: number, ownerId?: number, ownerName?: string | null, synchronized?: boolean, realRoomObject?: boolean, sizeZ?: number, allowStack?: boolean, allowSit?: boolean, allowLay?: boolean, allowWalk?: boolean, dimensionsX?: number, dimensionsY?: number, teleportTargetId?: number): boolean;
    addFurnitureFloorByTypeName(roomId: number, id: number, typeName: string, location: IVector3D, direction: IVector3D, state: number, objectData: IObjectData, extra?: number, expires?: number, usagePolicy?: number, ownerId?: number, ownerName?: string | null, synchronized?: boolean, realRoomObject?: boolean, sizeZ?: number, allowStack?: boolean, allowSit?: boolean, allowLay?: boolean, allowWalk?: boolean, dimensionsX?: number, dimensionsY?: number, teleportTargetId?: number): boolean;
    addFurnitureWall(roomId: number, id: number, typeId: number, location: IVector3D | null, direction: IVector3D | null, state: number, extra: string | null, expires?: number, usagePolicy?: number, ownerId?: number, ownerName?: string | null, realRoomObject?: boolean, allowStack?: boolean, allowSit?: boolean, allowLay?: boolean, allowWalk?: boolean, dimensionsX?: number, dimensionsY?: number, teleportTargetId?: number): boolean;
    initalizeTemporaryObjectsByType(type: string, contentLoaded: boolean): void;
    updateRoomObjectFloor(roomId: number, objectId: number, location: IVector3D | null, direction: IVector3D | null, state: number, data: IObjectData | null, extra?: number | null): boolean;
    updateRoomObjectWall(roomId: number, objectId: number, location: IVector3D, direction: IVector3D, state: number, extra?: string | null): boolean;
    updateRoomObjectUserAction(roomId: number, objectId: number, action: string, value: number, parameter?: string | null): boolean;
    updateRoomObjectUserFigure(roomId: number, objectId: number, figure: string, gender?: string | null, subType?: string | null, isRiding?: boolean): boolean;
    updateRoomObjectUserEffect(roomId: number, objectId: number, effectId: number, delay?: number): boolean;
    updateRoomObjectUserGesture(roomId: number, objectId: number, gestureId: number): boolean;
    updateRoomObjectUserPosture(roomId: number, objectId: number, type: string, parameter?: string | null): boolean;
    getFurnitureFloorImage(typeId: number, direction: IVector3D, scale: number, listener: IGetImageListener | null, bgColor?: number, extras?: string | null, state?: number, frameCount?: number, objectData?: IObjectData | null): IImageResult | null;
    getFurnitureWallImage(typeId: number, direction: IVector3D, scale: number, listener: IGetImageListener | null, bgColor?: number, extras?: string | null, state?: number, frameCount?: number): IImageResult | null;
    getRoomObjectImage(roomId: number, objectId: number, category: number, direction: IVector3D, scale: number, listener: IGetImageListener | null, bgColor?: number): IImageResult | null;
    getRoomObjectPetImage(typeId: number, paletteId: number, color: number, direction: IVector3D, scale: number, listener: IGetImageListener | null, headOnly?: boolean, bgColor?: number, customParts?: IPetCustomPart[] | null, posture?: string | null): IImageResult | null;
    getFurnitureFloorName(typeId: number): string | null;
    getFurnitureWallName(typeId: number, extra?: string | null): string | null;
    selectRoomObject(roomId: number, objectId: number, objectCategory: number): void;
    setSelectedAvatar(roomId: number, objectId: number): void;
    clearSelectedAvatar(roomId: number): void;
    cancelRoomObjectInsert(): void;
    getPetColorResult(petIndex: number, paletteIndex: number): IPetColorResult | null;
    getPetColorResultsForTag(petIndex: number, tagName: string): IPetColorResult[];
    cancelRoomObjectPlacement(): void;
    useRoomObject(objectId: number, category: number): boolean;
    objectInitialized(roomId: string, objectId: number, category: number): void;
    changeObjectModelData(roomId: number, objectId: number, category: number, numberKey: string, numberValue: number): boolean;
    /**
     * Shows these wired variable fx on an avatar, pet or floor furni, drawn by its visualization as
     * AIR does (stacked, fading in over 150 ms and out over 350 ms); fx left out fade out and leave.
     * False when the object is not in the room (yet).
     */
    setRoomObjectVariableFx(roomId: number, objectId: number, category: number, entries: IRoomObjectVariableFxEntry[]): boolean;
    changeObjectState(roomId: number, objectId: number, category: number): void;
    processRoomObjectOperation(objectId: number, category: number, operation: string): boolean;
    rotateActiveObjectPreview(positive: boolean): boolean;
    /** Drops the item being placed or moved where its preview stands; false when there is no valid preview. */
    commitActiveObjectPlacement(): boolean;
    modifyRoomObjectDataWithMap(objectId: number, category: number, operation: string, data: Map<string, string>): boolean
    modifyRoomObjectData(objectId: number, category: number, colorHex: string, data: string): boolean
    processRoomObjectPlacement(placementSource: string, id: number, category: number, typeId: number, legacyString?: string | null, stuffData?: IObjectData | null, state?: number, frameNumber?: number, posture?: string | null): boolean;
    dispatchMouseEvent(canvasId: number, x: number, y: number, type: string, altKey: boolean, ctrlKey: boolean, shiftKey: boolean, buttonDown: boolean): void;
    /** The floor and wall furni of the active room drawn under a canvas point, front-most first. */
    getFurnitureAt(canvasId: number, x: number, y: number, includeUnits?: boolean): { object: IRoomObject; category: number }[];
    createTextureFromRoom(roomId: number, canvasId?: number, bounds?: Rectangle | null): Texture | null;
    // Direct planes (room.planes.direct): on or off for every open room at once; WebGL2 only, else it stays off.
    setPlaneRenderMode(direct: boolean): void;
    readonly planesDrawnDirect: boolean;
    setAvatarAtlasMode(enabled: boolean): void;
    readonly avatarsDrawnInAtlas: boolean;
    saveTextureAsScreenshot(texture: RenderTexture, saveAsThumbnail?: boolean): Promise<void>;
    saveBase64AsScreenshot(base64: string, saveAsThumbnail?: boolean): void;
    deleteRoomObject(objectId: number, objectCategory: number): boolean;
    readonly roomManager: IRoomManager;
    readonly objectEventHandler: IRoomObjectEventManager;
    readonly activeRoomId: number;
    readonly selectedAvatarId: number;
    readonly isDecorating: boolean;
    /** AIR: the room's ConfigurationItemStates keep the `:chooser` user list closed for visitors below rights. */
    readonly activeRoomHasChooserDisabled: boolean;
    /** AIR: the room's ConfigurationItemStates hide the give / drop handitem actions. */
    readonly activeRoomHasHanditemControlBlocked: boolean;
    /** AIR: the room's ConfigurationItemStates let this viewer move, rotate and use any furni. */
    readonly activeRoomHasFreeFurniMovementsMode: boolean;
    moveBlocked: boolean;
    /** AIR "Click through avatars": a plain click on a player goes to what is under the avatar. Off by default. */
    avatarClickThrough: boolean;
    isAreaSelectionMode(): boolean;
    whereYouClickIsWhereYouGo(): boolean;
    /** What the room's wired asked this player's clicks on avatars and furni to do; forgotten with the room. */
    setWiredClickSettings(userOption: number, furniOption: number): void;
    readonly wiredClickUserOption: number;
    readonly wiredClickFurniOption: number;
}
