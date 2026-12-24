import { Container, Point, PointData, Rectangle, RenderTexture, Texture } from 'pixi.js';
import { IRoomGeometry, IRoomManager, IRoomObject, IRoomObjectController, IRoomObjectLight, IRoomRenderingCanvas } from '../../room';
import { IVector3D } from '../../utils';
import { IPetCustomPart } from '../session';
import { ICinematicCameraPermissions } from './ICinematicCameraPermissions';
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
    getPetDefaultPalette(petIndex: number, layerTag: string): IPetColorResult | null;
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
    /** AIR: the room's ConfigurationItemStates turn the camera off (no photos may be taken in this room). */
    readonly activeRoomHasCameraDisabled: boolean;
    moveBlocked: boolean;
    /** AIR "Click through avatars": a plain click on a player goes to what is under the avatar. Off by default. */
    avatarClickThrough: boolean;
    isAreaSelectionMode(): boolean;
    whereYouClickIsWhereYouGo(): boolean;
    /** What the room's wired asked this player's clicks on avatars and furni to do; forgotten with the room. */
    setWiredClickSettings(userOption: number, furniOption: number): void;
    readonly wiredClickUserOption: number;
    readonly wiredClickFurniOption: number;
    /**
     * Wired cinematic camera. The client translates the operations of the 848 packet into these calls; letterbox,
     * indicator, skip button, speech bubbles and fx / darkness overlays stay in the client. Object categories are
     * RoomObjectCategory (10 floor, 20 wall, 100 unit by room index); scales are canvas scales (1 the normal view).
     */
    /** Op 76: takes (true) or at once gives back (false) the room camera. False without the room or its canvas. */
    setCinematicCameraControl(roomId: number, controlled: boolean): boolean;
    /** Op 76 params 0, 2, 8 and 9: what the viewer may still do while controlled. False when not controlled. */
    setCinematicCameraPermissions(roomId: number, permissions: Partial<ICinematicCameraPermissions>): boolean;
    setCinematicUserZoomAllowed(roomId: number, allowed: boolean): boolean;
    isCinematicCameraControlled(roomId: number): boolean;
    getCinematicCameraPermissions(roomId: number): Readonly<ICinematicCameraPermissions> | null;
    /** Op 72: x, y, z in tiles (the packet's values / 1000), easing 0-4; an optional target object's picture is aimed at. */
    moveCinematicCamera(roomId: number, x: number, y: number, z: number, durationMs: number, easing: number, targetCategory?: number, targetId?: number): boolean;
    /** Op 73. */
    followCinematicObject(roomId: number, objectId: number, category: number): boolean;
    /** Op 74: scale is the packet's value / 100. */
    zoomCinematicCamera(roomId: number, scale: number, durationMs: number): boolean;
    /** Op 71: strength in pixels. */
    shakeCinematicCamera(roomId: number, strength: number, durationMs: number): boolean;
    /** Op 75 type 2 (dizziness): sways the view at this level, 0 to 1, until it is set to 0. False when not controlled. */
    swayCinematicCamera(roomId: number, level: number): boolean;
    /** Op 75 type 5 with its shake: draws the room this many screen pixels off its place, controlled or not; 0, 0 ends it. */
    setCinematicEffectOffset(roomId: number, x: number, y: number): void;
    /** Op 70 param 0: zooms back to the view taken over, then the normal camera resumes. */
    stopCinematicCamera(roomId: number, zoomBackDurationMs?: number): boolean;
    /**
     * Op 79 shapes 2 and 3: the room dark, with the target (or every object near it) lit along its own outline. Null
     * ends it. True once the room canvas shows it; false while it does not, or when it cannot (no such object, nothing
     * of it to draw, no WebGL): the client then draws its plain light.
     */
    setRoomObjectLight(roomId: number, targetId: number, targetCategory: number, light: IRoomObjectLight | null): boolean;
    readonly cinematicClickThroughUsers: boolean;
    readonly cinematicClickThroughFurni: boolean;
    readonly cinematicWalkBlocked: boolean;
}
