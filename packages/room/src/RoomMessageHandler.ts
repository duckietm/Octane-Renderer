import { AvatarGuideStatus, IConnection, IMessageEvent, IRoomCreator, IRoomObjectController, IRoomObject, IVector3D, LegacyDataType, MapDataType, ObjectRolling, PetType, RoomObjectCategory, RoomObjectType, RoomObjectUserType, RoomObjectVariable } from '@octane/api';
import { wiredMovementPosture, wiredMovementSeatOffset, wiredSeatAnchorId } from './wiredMovementPosture';
import { AreaHideMessageEvent, ConfigurationItemStatesEvent, ConfInvisStateMessageEvent, DiceValueMessageEvent, FloorHeightMapEvent, FurnitureAliasesComposer, FurnitureAliasesEvent, FurnitureDataEvent, FurnitureFloorAddEvent, FurnitureFloorDataParser, FurnitureFloorEvent, FurnitureFloorRemoveEvent, FurnitureFloorUpdateEvent, FurnitureWallAddEvent, FurnitureWallDataParser, FurnitureWallEvent, FurnitureWallRemoveEvent, FurnitureWallUpdateEvent, GetCommunication, GetRoomEntryDataMessageComposer, GuideSessionEndedMessageEvent, GuideSessionErrorMessageEvent, GuideSessionStartedMessageEvent, IgnoreResultEvent, ItemDataUpdateMessageEvent, ObjectsDataUpdateEvent, ObjectsRollingEvent, OneWayDoorStatusMessageEvent, RecolorFurniUpdateEvent, PetExperienceEvent, PetFigureUpdateEvent, RoomEntryTileMessageEvent, RoomEntryTileMessageParser, RoomHeightMapEvent, RoomHeightMapUpdateEvent, RoomPaintEvent, RoomReadyMessageEvent, RoomUnitChatEvent, RoomUnitChatShoutEvent, RoomUnitChatWhisperEvent, RoomUnitDanceEvent, RoomUnitEffectEvent, RoomUnitEvent, RoomUnitExpressionEvent, RoomUseHabbiconEvent, RoomUnitHandItemEvent, RoomUnitIdleEvent, RoomUnitInfoEvent, RoomUnitNumberEvent, RoomUnitRemoveEvent, RoomUnitStatusEvent, RoomUnitStatusMessage, RoomUnitTypingEvent, RoomVisualizationSettingsEvent, UserInfoEvent, WiredFurniMoveStyleEvent, WiredFurniMoveStyleParser, WiredFurniMovementData, WiredMovementsEvent, WiredUserDirectionUpdateData, WiredUserMovementData, YouArePlayingGameEvent, WiredFurniHighlightEvent, WiredFurniTransparencyEvent, WiredFurniVisualizationStateEvent, WiredUserHighlightEvent, WiredUserTransparencyEvent, WiredUserVisualizationStateEvent } from '@octane/communication';
import { GetEventDispatcher, OctaneEventType, RoomEngineObjectEvent, SocketReauthenticatedEvent } from '@octane/events';
import { GetRoomSessionManager, GetSessionDataManager } from '@octane/session';
import { Vector3d } from '@octane/utils';
import { FloorHeightMapMessageParser } from '@octane/communication';
import { ItemRemoveMultipleEvent, ItemsStateUpdateEvent, ObjectRemoveMultipleEvent } from '@octane/communication';
import { GetRoomEngine } from './GetRoomEngine';
import { RoomVariableEnum } from './RoomVariableEnum';
import { settleUnitPosture } from './UnitStatusPosture';
import { ObjectFurnitureHighlightUpdateMessage, ObjectFurnitureTransparencyUpdateMessage, ObjectRoomMapUpdateMessage, RoomObjectUpdateMessage } from './messages';
import { RoomPlaneParser } from './object/RoomPlaneParser';
import { FurnitureStackingHeightMap, LegacyWallGeometry } from './utils';

const ROOM_OWN_OBJECT_ID = -1;

/** What the server named since a resumed session asked for its room again. */
type RoomCatchUp = {
    units: Set<number>;
    floorItems: Set<number>;
    wallItems: Set<number>;
    itemsArrived: boolean;
};

type AreaHideControllerState = {
    rootX: number;
    rootY: number;
    width: number;
    length: number;
    invert: boolean;
    wallItems: boolean;
    invisibility: boolean;
};

export class RoomMessageHandler
{
    private static WIRED_FURNI_ANCHOR_NONE = 0;
    private static WIRED_FURNI_ANCHOR_USER = 1;
    private static WIRED_FURNI_ANCHOR_FURNI = 2;
    private static ROOM_USER_WALK_DURATION = 500;
    private static WIRED_MOVEMENT_STATUS_GRACE = 250;
    private static WIRED_MOVEMENT_Z_EPSILON = 0.01;

    private _connection: IConnection | null = null;
    private _roomEngine: IRoomCreator | null = null;
    private _planeParser: RoomPlaneParser | null = new RoomPlaneParser();
    private _latestEntryTileEvent: RoomEntryTileMessageEvent | null = null;
    private _serverFloor: FloorHeightMapMessageParser | null = null;
    private _serverStackingMap: FurnitureStackingHeightMap | null = null;
    private _previewFloor: FloorHeightMapMessageParser | null = null;
    private _messageEvents: IMessageEvent[] = [];
    // Wired transparency and highlight for objects that are not in the room yet, applied when they are added.
    private _pendingWiredEffects = new Map<string, Map<string, RoomObjectUpdateMessage>>();
    private _activeWiredUserMovements = new Map<number, { expiresAt: number, sourceX: number, sourceY: number, sourceZ: number, targetX: number, targetY: number, targetZ: number }>();
    private _activeRoomUserWalks = new Map<number, { startedAt: number, targetX: number, targetY: number, targetZ: number, duration: number }>();
    private _jumpingUnitIds = new Set<number>();
    private _walkingUnitIds = new Set<number>();
    private _roomUnitIndexByIdentity = new Map<string, number>();
    private _activeConfInvisHiddenItemIds = new Set<number>();
    private _confInvisReapplyTimeouts: ReturnType<typeof setTimeout>[] = [];
    private _delayedFloorRemovals: Set<ReturnType<typeof setTimeout>> = new Set();
    private _activeAreaHideControllers = new Map<number, AreaHideControllerState>();
    private _areaHideReapplyTimeouts: ReturnType<typeof setTimeout>[] = [];
    private _isConfInvisControlActive = false;
    private _catchUp: RoomCatchUp | null = null;

    private _currentRoomId: number = 0;
    private _ownUserId: number = 0;
    private _initialConnection: boolean = true;
    private _guideId: number = -1;
    private _requesterId: number = -1;

    public async init(): Promise<void>
    {
        this._connection = GetCommunication().connection;
        this._roomEngine = GetRoomEngine();
        this._messageEvents = [
            new UserInfoEvent(this.onUserInfoEvent.bind(this)),
            new RoomReadyMessageEvent(this.onRoomReadyMessageEvent.bind(this)),
            new RoomPaintEvent(this.onRoomPaintEvent.bind(this)),
            new FloorHeightMapEvent(this.onRoomModelEvent.bind(this)),
            new RoomHeightMapEvent(this.onRoomHeightMapEvent.bind(this)),
            new RoomHeightMapUpdateEvent(this.onRoomHeightMapUpdateEvent.bind(this)),
            new RoomVisualizationSettingsEvent(this.onRoomThicknessEvent.bind(this)),
            new RoomEntryTileMessageEvent(this.onRoomDoorEvent.bind(this)),
            new ObjectsRollingEvent(this.onRoomRollingEvent.bind(this)),
            new WiredMovementsEvent(this.onWiredMovementsEvent.bind(this)),
            new WiredFurniMoveStyleEvent(this.onWiredFurniMoveStyleEvent.bind(this)),
            new WiredFurniTransparencyEvent(this.onWiredFurniTransparencyEvent.bind(this)),
            new WiredUserTransparencyEvent(this.onWiredUserTransparencyEvent.bind(this)),
            new WiredFurniHighlightEvent(this.onWiredFurniHighlightEvent.bind(this)),
            new WiredUserHighlightEvent(this.onWiredUserHighlightEvent.bind(this)),
            new WiredFurniVisualizationStateEvent(this.onWiredFurniVisualizationStateEvent.bind(this)),
            new WiredUserVisualizationStateEvent(this.onWiredUserVisualizationStateEvent.bind(this)),
            new ObjectsDataUpdateEvent(this.onObjectsDataUpdateEvent.bind(this)),
            new FurnitureAliasesEvent(this.onFurnitureAliasesEvent.bind(this)),
            new FurnitureFloorAddEvent(this.onFurnitureFloorAddEvent.bind(this)),
            new FurnitureFloorEvent(this.onFurnitureFloorEvent.bind(this)),
            new FurnitureFloorRemoveEvent(this.onFurnitureFloorRemoveEvent.bind(this)),
            new ObjectRemoveMultipleEvent(this.onObjectRemoveMultipleEvent.bind(this)),
            new FurnitureFloorUpdateEvent(this.onFurnitureFloorUpdateEvent.bind(this)),
            new FurnitureWallAddEvent(this.onFurnitureWallAddEvent.bind(this)),
            new FurnitureWallEvent(this.onFurnitureWallEvent.bind(this)),
            new FurnitureWallRemoveEvent(this.onFurnitureWallRemoveEvent.bind(this)),
            new ItemRemoveMultipleEvent(this.onItemRemoveMultipleEvent.bind(this)),
            new FurnitureWallUpdateEvent(this.onFurnitureWallUpdateEvent.bind(this)),
            new FurnitureDataEvent(this.onFurnitureDataEvent.bind(this)),
            new ItemDataUpdateMessageEvent(this.onItemDataUpdateMessageEvent.bind(this)),
            new ItemsStateUpdateEvent(this.onItemsStateUpdateEvent.bind(this)),
            new OneWayDoorStatusMessageEvent(this.onOneWayDoorStatusMessageEvent.bind(this)),
            new AreaHideMessageEvent(this.onAreaHideMessageEvent.bind(this)),
            new ConfInvisStateMessageEvent(this.onConfInvisStateMessageEvent.bind(this)),
            new RoomUnitDanceEvent(this.onRoomUnitDanceEvent.bind(this)),
            new RoomUnitEffectEvent(this.onRoomUnitEffectEvent.bind(this)),
            new RoomUnitEvent(this.onRoomUnitEvent.bind(this)),
            new RoomUnitExpressionEvent(this.onRoomUnitExpressionEvent.bind(this)),
            new RoomUseHabbiconEvent(this.onRoomUseHabbiconEvent.bind(this)),
            new RoomUnitHandItemEvent(this.onRoomUnitHandItemEvent.bind(this)),
            new RoomUnitIdleEvent(this.onRoomUnitIdleEvent.bind(this)),
            new RoomUnitInfoEvent(this.onRoomUnitInfoEvent.bind(this)),
            new RoomUnitNumberEvent(this.onRoomUnitNumberEvent.bind(this)),
            new RoomUnitRemoveEvent(this.onRoomUnitRemoveEvent.bind(this)),
            new RoomUnitStatusEvent(this.onRoomUnitStatusEvent.bind(this)),
            new RoomUnitChatEvent(this.onRoomUnitChatEvent.bind(this)),
            new RoomUnitChatShoutEvent(this.onRoomUnitChatEvent.bind(this)),
            new RoomUnitChatWhisperEvent(this.onRoomUnitChatEvent.bind(this)),
            new RoomUnitTypingEvent(this.onRoomUnitTypingEvent.bind(this)),
            new PetFigureUpdateEvent(this.onPetFigureUpdateEvent.bind(this)),
            new PetExperienceEvent(this.onPetExperienceEvent.bind(this)),
            new YouArePlayingGameEvent(this.onYouArePlayingGameEvent.bind(this)),
            new ConfigurationItemStatesEvent(this.onConfigurationItemStatesEvent.bind(this)),
            new DiceValueMessageEvent(this.onDiceValueMessageEvent.bind(this)),
            new RecolorFurniUpdateEvent(this.onRecolorFurniUpdateEvent.bind(this)),
            new IgnoreResultEvent(this.onIgnoreResultEvent.bind(this)),
            new GuideSessionStartedMessageEvent(this.onGuideSessionStartedMessageEvent.bind(this)),
            new GuideSessionEndedMessageEvent(this.onGuideSessionEndedMessageEvent.bind(this)),
            new GuideSessionErrorMessageEvent(this.onGuideSessionErrorMessageEvent.bind(this))
        ];

        for(const event of this._messageEvents)
        {
            this._connection.addMessageEvent(event);
        }

        GetEventDispatcher().addEventListener(OctaneEventType.BLOCKED_USERS_UPDATED, this.onBlockedUsersUpdated);
        GetEventDispatcher().addEventListener(RoomEngineObjectEvent.ADDED, this.onWiredEffectObjectAdded);
        GetEventDispatcher().addEventListener(OctaneEventType.SOCKET_REAUTHENTICATED, this.onSocketReauthenticated);
    }

    public dispose(): void
    {
        GetEventDispatcher().removeEventListener(OctaneEventType.BLOCKED_USERS_UPDATED, this.onBlockedUsersUpdated);
        GetEventDispatcher().removeEventListener(RoomEngineObjectEvent.ADDED, this.onWiredEffectObjectAdded);
        GetEventDispatcher().removeEventListener(OctaneEventType.SOCKET_REAUTHENTICATED, this.onSocketReauthenticated);
        this._catchUp = null;
        this._pendingWiredEffects.clear();

        if(this._connection)
        {
            for(const event of this._messageEvents)
            {
                this._connection.removeMessageEvent(event);
            }
        }

        this._messageEvents = [];
        this._connection = null;
        this._roomEngine = null;
        this._latestEntryTileEvent = null;
        this._serverFloor = null;
        this._serverStackingMap = null;
        this._previewFloor = null;
        this._activeWiredUserMovements.clear();
        this._activeRoomUserWalks.clear();
        this._jumpingUnitIds.clear();
        this._walkingUnitIds.clear();
        this._roomUnitIndexByIdentity.clear();
        if(this._planeParser)
        {
            this._planeParser.dispose();
            this._planeParser = null;
        }
        this._activeConfInvisHiddenItemIds.clear();
        this.clearConfInvisReapplyTimeouts();
        this.clearDelayedFloorRemovals();
        this._activeAreaHideControllers.clear();
        this.clearAreaHideReapplyTimeouts();
        this._isConfInvisControlActive = false;
    }

    public setRoomId(id: number): void
    {
        if(this._currentRoomId !== 0)
        {
            if(this._roomEngine) this._roomEngine.destroyRoom(this._currentRoomId);
        }

        this._currentRoomId = id;
        this._catchUp = null;
        this._latestEntryTileEvent = null;
        this._serverFloor = null;
        this._serverStackingMap = null;
        this._previewFloor = null;
        this._pendingWiredEffects.clear();
        this._activeWiredUserMovements.clear();
        this._activeRoomUserWalks.clear();
        this._jumpingUnitIds.clear();
        this._walkingUnitIds.clear();
        this._roomUnitIndexByIdentity.clear();
        this._activeConfInvisHiddenItemIds.clear();
        this.clearConfInvisReapplyTimeouts();
        this.clearDelayedFloorRemovals();
        this._activeAreaHideControllers.clear();
        this.clearAreaHideReapplyTimeouts();
        this._isConfInvisControlActive = false;
    }

    public clearRoomId(): void
    {
        this.clearDelayedFloorRemovals();
        this._currentRoomId = 0;
        this._catchUp = null;
        this._latestEntryTileEvent = null;
        this._serverFloor = null;
        this._serverStackingMap = null;
        this._previewFloor = null;
        this._pendingWiredEffects.clear();
        this._activeWiredUserMovements.clear();
        this._activeRoomUserWalks.clear();
        this._jumpingUnitIds.clear();
        this._walkingUnitIds.clear();
        this._roomUnitIndexByIdentity.clear();
        this._activeConfInvisHiddenItemIds.clear();
        this.clearConfInvisReapplyTimeouts();
        this._activeAreaHideControllers.clear();
        this.clearAreaHideReapplyTimeouts();
        this._isConfInvisControlActive = false;
    }

    /**
     * The session was resumed and the room stayed open, so no entry follows: ask the server for the room as it is now.
     * Whatever its lists do not name left while the connection was gone. An older server does not answer.
     */
    private onSocketReauthenticated = (event: SocketReauthenticatedEvent): void =>
    {
        this._catchUp = null;

        if(!event.sessionResumed || (this._currentRoomId <= 0) || (event.roomId !== this._currentRoomId)) return;

        if(!this._connection || !this._roomEngine?.getRoomInstance(this._currentRoomId)) return;

        this._catchUp = { units: new Set(), floorItems: new Set(), wallItems: new Set(), itemsArrived: false };
        this._connection.send(new GetRoomEntryDataMessageComposer());
    };

    /** The lists are complete: everything they left out is taken away, and the effects sent next start from nothing. */
    private finishCatchUp(): void
    {
        const catchUp = this._catchUp;
        const roomEngine = this._roomEngine;

        if(!catchUp || !catchUp.itemsArrived || !roomEngine) return;

        this._catchUp = null;

        const roomId = this._currentRoomId;
        const missing = (category: number, named: Set<number>) =>
            roomEngine.getRoomObjects(roomId, category).map(object => object.id).filter(id => (id > 0) && !named.has(id));

        for(const id of missing(RoomObjectCategory.FLOOR, catchUp.floorItems)) roomEngine.removeRoomObjectFloor(roomId, id);
        for(const id of missing(RoomObjectCategory.WALL, catchUp.wallItems)) roomEngine.removeRoomObjectWall(roomId, id);

        roomEngine.refreshTileObjectMap(roomId, 'RoomMessageHandler.finishCatchUp()');

        const session = GetRoomSessionManager().getSession(roomId);

        for(const id of missing(RoomObjectCategory.UNIT, catchUp.units))
        {
            if(id === session?.ownRoomIndex) continue;

            this.removeUnit(id);
            session?.userDataManager.removeUserData(id);
        }

        for(const itemId of [ ...this._activeAreaHideControllers.keys() ]) this.removeAreaHideController(itemId);

        this._pendingWiredEffects.clear();

        const noHighlight = new ObjectFurnitureHighlightUpdateMessage(0, 0, 0, 0, 0, true);
        const opaque = new ObjectFurnitureTransparencyUpdateMessage(0, false, 0, true);

        for(const category of [ RoomObjectCategory.FLOOR, RoomObjectCategory.WALL, RoomObjectCategory.UNIT ])
        {
            for(const { id } of roomEngine.getRoomObjects(roomId, category))
            {
                const object = roomEngine.getRoomObject(roomId, id, category);

                object?.processUpdateMessage(noHighlight);

                if(category === RoomObjectCategory.UNIT) object?.processUpdateMessage(opaque);
            }
        }
    }

    private onUserInfoEvent(event: UserInfoEvent): void
    {
        if(!(event instanceof UserInfoEvent) || !event.connection) return;

        const parser = event.getParser();

        if(!parser || !parser.userInfo) return;

        this._ownUserId = parser.userInfo.userId;
    }

    private onRoomReadyMessageEvent(event: RoomReadyMessageEvent): void
    {
        const parser = event.getParser();

        // A room that already stands is being entered again (a reconnect the server did not resume): it sends the
        // room whole, so the old one goes first. Otherwise players and furni that left meanwhile stayed as ghosts,
        // and our own avatar stood twice under its old and new room index.
        if((this._currentRoomId !== parser.roomId) || this._roomEngine?.getRoomInstance(parser.roomId))
        {
            this.setRoomId(parser.roomId);
        }

        if(this._roomEngine)
        {
            this._roomEngine.setRoomInstanceModelName(parser.roomId, parser.name);
        }

        const connection = event.connection;

        if(!connection) return;

        if(this._initialConnection)
        {
            connection.send(new FurnitureAliasesComposer());

            this._initialConnection = false;

            return;
        }

        connection.send(new GetRoomEntryDataMessageComposer());
    }

    private onRoomPaintEvent(event: RoomPaintEvent): void
    {
        if(!(event instanceof RoomPaintEvent)) return;

        const parser = event.getParser();

        if(!parser) return;

        const floorType = parser.floorType;
        const wallType = parser.wallType;
        const landscapeType = parser.landscapeType;

        if(this._roomEngine)
        {
            this._roomEngine.updateRoomInstancePlaneType(this._currentRoomId, floorType, wallType, landscapeType);
        }
    }

    private onRoomModelEvent(event: FloorHeightMapEvent): void
    {
        if(!(event instanceof FloorHeightMapEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        const roomMap = this._rebuildFloorGeometry(parser);

        if(!roomMap) return;

        this._serverFloor = parser;
        this._previewFloor = null;
        this._roomEngine.createRoomInstance(this._currentRoomId, roomMap);
    }

    public applyFloorModelLocally(modelString: string, wallHeight: number, scale: boolean = true): boolean
    {
        if(!this._roomEngine || this._currentRoomId <= 0 || !modelString) return false;

        const parser = new FloorHeightMapMessageParser();

        parser.flush();

        if(!parser.parseModel(modelString, wallHeight, scale)) return false;

        const roomMap = this._rebuildFloorGeometry(parser);

        if(!roomMap) return false;

        const roomObject = this._roomEngine.getRoomObject(this._currentRoomId, ROOM_OWN_OBJECT_ID, RoomObjectCategory.ROOM);

        if(!roomObject) return false;

        const currentMap = roomObject.model.getValue<{ holeMap?: { id: number, x: number, y: number, width: number, height: number, invert: boolean }[] }>(RoomObjectVariable.ROOM_MAP_DATA);

        if(currentMap && currentMap.holeMap && currentMap.holeMap.length)
        {
            for(const hole of currentMap.holeMap)
            {
                if(hole) roomMap.holeMap.push(hole);
            }
        }

        roomObject.processUpdateMessage(new ObjectRoomMapUpdateMessage(roomMap));
        this._rebuildFurnitureStackingMap(parser);
        return true;
    }

    /**
     * The stacking heights for a floor plan that is only drawn here. The server's map holds the top of the furni on each tile, so
     * each tile keeps what stands on it above its new floor, and the server's own plan gives back exactly the server's map.
     */
    private _rebuildFurnitureStackingMap(parser: FloorHeightMapMessageParser): void
    {
        if(!this._roomEngine) return;

        const width = parser.width;
        const height = parser.height;
        const heightMap = new FurnitureStackingHeightMap(width, height);
        const server = this._serverStackingMap;
        const serverFloor = this._serverFloor;

        for(let y = 0; y < height; y++)
        {
            for(let x = 0; x < width; x++)
            {
                const tileHeight = parser.getHeight(x, y);
                const isRoomTile = (tileHeight !== FloorHeightMapMessageParser.TILE_BLOCKED);
                const oldFloor = (serverFloor && (x < serverFloor.width) && (y < serverFloor.height)) ? serverFloor.getHeight(x, y) : FloorHeightMapMessageParser.TILE_BLOCKED;
                const isKept = (isRoomTile && !!server && server.getIsRoomTile(x, y) && (oldFloor !== FloorHeightMapMessageParser.TILE_BLOCKED));
                const above = (isKept && server) ? (server.getTileHeight(x, y) - oldFloor) : 0;

                heightMap.setTileHeight(x, y, isRoomTile ? (tileHeight + above) : 0);
                heightMap.setStackingBlocked(x, y, (isKept && server) ? server.getStackingBlocked(x, y) : false);
                heightMap.setIsRoomTile(x, y, isRoomTile);
            }
        }

        this._previewFloor = parser;
        this._roomEngine.setFurnitureStackingHeightMap(this._currentRoomId, heightMap);
        this._roomEngine.refreshTileObjectMap(this._currentRoomId, 'RoomMessageHandler.applyFloorModelLocally');
    }

    private _rebuildFloorGeometry(parser: FloorHeightMapMessageParser)
    {
        const planeParser = this._planeParser;

        if(!planeParser) return null;

        const roomEngine = this._roomEngine;

        if(!roomEngine) return null;

        const wallGeometry = roomEngine.getLegacyWallGeometry(this._currentRoomId);

        if(!wallGeometry) return null;

        planeParser.reset();

        const width = parser.width;
        const height = parser.height;

        planeParser.initializeTileMap(width, height);

        let entryTile: RoomEntryTileMessageParser | null = null;

        if(this._latestEntryTileEvent) entryTile = this._latestEntryTileEvent.getParser();

        let doorX = -1;
        let doorY = -1;
        let doorZ = 0;
        let doorDirection = 0;

        let y = 0;

        while(y < height)
        {
            let x = 0;

            while(x < width)
            {
                const tileHeight = parser.getHeight(x, y);

                if(((((y > 0) && (y < (height - 1))) || ((x > 0) && (x < (width - 1)))) && (!(tileHeight === RoomPlaneParser.TILE_BLOCKED))) && ((entryTile == null) || ((x === entryTile.x) && (y === entryTile.y))))
                {
                    if(((parser.getHeight(x, (y - 1)) === RoomPlaneParser.TILE_BLOCKED) && (parser.getHeight((x - 1), y) === RoomPlaneParser.TILE_BLOCKED)) && (parser.getHeight(x, (y + 1)) === RoomPlaneParser.TILE_BLOCKED))
                    {
                        doorX = (x + 0.5);
                        doorY = y;
                        doorZ = tileHeight;
                        doorDirection = 90;
                    }

                    if(((parser.getHeight(x, (y - 1)) === RoomPlaneParser.TILE_BLOCKED) && (parser.getHeight((x - 1), y) === RoomPlaneParser.TILE_BLOCKED)) && (parser.getHeight((x + 1), y) === RoomPlaneParser.TILE_BLOCKED))
                    {
                        doorX = x;
                        doorY = (y + 0.5);
                        doorZ = tileHeight;
                        doorDirection = 180;
                    }
                }

                planeParser.setTileHeight(x, y, tileHeight);

                x++;
            }

            y++;
        }

        planeParser.setTileHeight(Math.floor(doorX), Math.floor(doorY), doorZ);
        planeParser.initializeFromTileData(parser.wallHeight);
        planeParser.setTileHeight(Math.floor(doorX), Math.floor(doorY), (doorZ + planeParser.wallHeight));

        wallGeometry.scale = LegacyWallGeometry.DEFAULT_SCALE;
        wallGeometry.initialize(width, height, planeParser.floorHeight);

        let heightIterator = (parser.height - 1);

        while(heightIterator >= 0)
        {
            let widthIterator = (parser.width - 1);

            while(widthIterator >= 0)
            {
                wallGeometry.setHeight(widthIterator, heightIterator, planeParser.getTileHeight(widthIterator, heightIterator));
                widthIterator--;
            }

            heightIterator--;
        }

        const roomMap = planeParser.getMapData();

        roomMap.doors.push({
            x: doorX,
            y: doorY,
            z: doorZ,
            dir: doorDirection
        });

        return roomMap;
    }

    private onRoomHeightMapEvent(event: RoomHeightMapEvent): void
    {
        if(!(event instanceof RoomHeightMapEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        const width = parser.width;
        const height = parser.height;
        const heightMap = new FurnitureStackingHeightMap(width, height);

        let y = 0;

        while(y < height)
        {
            let x = 0;

            while(x < width)
            {
                heightMap.setTileHeight(x, y, parser.getTileHeight(x, y));
                heightMap.setStackingBlocked(x, y, parser.getStackingBlocked(x, y));
                heightMap.setIsRoomTile(x, y, parser.isRoomTile(x, y));

                x++;
            }

            y++;
        }

        this._serverStackingMap = heightMap;
        this._previewFloor = null;
        this._roomEngine.setFurnitureStackingHeightMap(this._currentRoomId, heightMap);
    }

    private onRoomHeightMapUpdateEvent(event: RoomHeightMapUpdateEvent): void
    {
        if(!(event instanceof RoomHeightMapUpdateEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        const previewFloor = this._previewFloor;
        const heightMap = (previewFloor && this._serverStackingMap) ? this._serverStackingMap : this._roomEngine.getFurnitureStackingHeightMap(this._currentRoomId);

        if(!heightMap) return;

        while(parser.next())
        {
            heightMap.setTileHeight(parser.x, parser.y, parser.tileHeight());
            heightMap.setStackingBlocked(parser.x, parser.y, parser.isStackingBlocked());
            heightMap.setIsRoomTile(parser.x, parser.y, parser.isRoomTile());
        }

        if(previewFloor) this._rebuildFurnitureStackingMap(previewFloor);
        else this._roomEngine.refreshTileObjectMap(this._currentRoomId, 'RoomMessageHandler.onRoomHeightMapUpdateEvent()');
    }

    private onRoomThicknessEvent(event: RoomVisualizationSettingsEvent): void
    {
        if(!(event instanceof RoomVisualizationSettingsEvent)) return;

        const parser = event.getParser();

        if(!parser) return;

        const visibleWall = !parser.hideWalls;
        const visibleFloor = true;
        const thicknessWall = parser.thicknessWall;
        const thicknessFloor = parser.thicknessFloor;

        if(this._roomEngine)
        {
            this._roomEngine.updateRoomInstancePlaneVisibility(this._currentRoomId, visibleWall, visibleFloor);
            this._roomEngine.updateRoomInstancePlaneThickness(this._currentRoomId, thicknessWall, thicknessFloor);
        }
    }

    private onRoomDoorEvent(event: RoomEntryTileMessageEvent): void
    {
        if(!(event instanceof RoomEntryTileMessageEvent)) return;

        this._latestEntryTileEvent = event;
    }

    private onRoomRollingEvent(event: ObjectsRollingEvent): void
    {
        if(!(event instanceof ObjectsRollingEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        this._roomEngine.updateRoomObjectFloor(this._currentRoomId, parser.rollerId, null, null, 1, null);
        this._roomEngine.updateRoomObjectFloor(this._currentRoomId, parser.rollerId, null, null, 2, null);
        this.applyConfInvisStateToFloorObjects([ parser.rollerId ]);
        this.applyAreaHideStateToFloorObjects([ parser.rollerId ]);

        const furnitureRolling = parser.itemsRolling;

        if(furnitureRolling && furnitureRolling.length)
        {
            for(const rollData of furnitureRolling)
            {
                if(!rollData) continue;

                this._roomEngine.rollRoomObjectFloor(this._currentRoomId, rollData.id, rollData.location, rollData.targetLocation);
            }

            this.scheduleAreaHideReapply(this._currentRoomId);
        }

        const unitRollData = parser.unitRolling;

        if(unitRollData)
        {
            this.applyRollingUnitMovement(unitRollData);
        }
    }

    private onWiredFurniMoveStyleEvent(event: WiredFurniMoveStyleEvent): void
    {
        if(!(event instanceof WiredFurniMoveStyleEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser || !parser.itemIds.length) return;

        const category = (parser.kind === WiredFurniMoveStyleParser.KIND_UNIT) ? RoomObjectCategory.UNIT : RoomObjectCategory.FLOOR;

        for(const itemId of parser.itemIds)
        {
            const object = this._roomEngine.getRoomObject(this._currentRoomId, itemId, category);

            if(!object || !object.model) continue;

            object.model.setValue(RoomObjectVariable.FURNITURE_MOVE_STYLE, parser.style);
            object.model.setValue(RoomObjectVariable.FURNITURE_MOVE_STYLE_INTENSITY, parser.intensity);
            object.model.setValue(RoomObjectVariable.FURNITURE_MOVE_OVERSHOOT, parser.overshoot);
        }
    }

    private onWiredMovementsEvent(event: WiredMovementsEvent): void
    {
        if(!(event instanceof WiredMovementsEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        if(parser.furniMovements?.length)
        {
            for(const movement of parser.furniMovements)
            {
                if(!movement) continue;

                const resolvedMovement = this.resolveAnchoredFurniMovement(movement);

                this._roomEngine.rollRoomObjectFloor(
                    this._currentRoomId,
                    movement.id,
                    resolvedMovement.location,
                    resolvedMovement.targetLocation,
                    resolvedMovement.duration,
                    new Vector3d(movement.rotation),
                    resolvedMovement.elapsed,
                    resolvedMovement.anchorObject,
                    resolvedMovement.anchorOffset);
            }
        }

        if(parser.userMovements?.length)
        {
            for(const movement of parser.userMovements)
            {
                if(!movement) continue;

                this.applyWiredUserMovement(movement, parser.furniMovements);
            }
        }

        if(parser.userDirectionUpdates?.length)
        {
            for(const update of parser.userDirectionUpdates)
            {
                if(!update) continue;

                this.applyWiredUserDirectionUpdate(update);
            }
        }
    }

    private applyRollingUnitMovement(movement: ObjectRolling): void
    {
        const roomEngine = this._roomEngine;

        if(!roomEngine) return;

        // isSlide must be set so MovingObjectLogic treats consecutive roller
        // pulses as a chain (queueing + cadence smoothing) instead of
        // restarting a fresh move on every pulse.
        roomEngine.updateRoomObjectUserLocation(this._currentRoomId, movement.id, movement.location, movement.targetLocation, false, 0, null, NaN, true, true);

        const object = roomEngine.getRoomObjectUser(this._currentRoomId, movement.id);

        if(object && object.type !== RoomObjectUserType.MONSTER_PLANT)
        {
            const posture = wiredMovementPosture(movement.movementType, object.model?.getValue<string>(RoomObjectVariable.FIGURE_POSTURE));

            if(posture) roomEngine.updateRoomObjectUserPosture(this._currentRoomId, movement.id, posture);
        }
    }

    private resolveAnchoredFurniMovement(movement: WiredFurniMovementData): { location: IVector3D, targetLocation: IVector3D, duration: number, elapsed: number, anchorObject: IRoomObjectController | null, anchorOffset: IVector3D | null }
    {
        if(!movement || !movement.anchorType || (movement.anchorType === RoomMessageHandler.WIRED_FURNI_ANCHOR_NONE))
        {
            return {
                location: movement.location,
                targetLocation: movement.targetLocation,
                duration: movement.duration,
                elapsed: movement.elapsed,
                anchorObject: null,
                anchorOffset: null
            };
        }

        const anchorObject = this.getWiredFurniAnchorObject(movement);
        const activeUserWalk = (movement.anchorType === RoomMessageHandler.WIRED_FURNI_ANCHOR_USER)
            ? this.getActiveRoomUserWalk(movement.anchorId)
            : null;

        if(activeUserWalk)
        {
            const walkElapsed = Math.max(0, Math.min(activeUserWalk.duration, (Date.now() - activeUserWalk.startedAt)));

            return {
                location: movement.location,
                targetLocation: new Vector3d(activeUserWalk.targetX, activeUserWalk.targetY, activeUserWalk.targetZ),
                duration: activeUserWalk.duration,
                elapsed: walkElapsed,
                anchorObject: null,
                anchorOffset: null
            };
        }

        if(!anchorObject)
        {
            return {
                location: movement.location,
                targetLocation: movement.targetLocation,
                duration: movement.duration,
                elapsed: movement.elapsed,
                anchorObject: null,
                anchorOffset: null
            };
        }

        const anchorLocation = anchorObject.getLocation();

        if(!anchorLocation)
        {
            return {
                location: movement.location,
                targetLocation: movement.targetLocation,
                duration: movement.duration,
                elapsed: movement.elapsed,
                anchorObject: null,
                anchorOffset: null
            };
        }

        return {
            location: new Vector3d(anchorLocation.x, anchorLocation.y, anchorLocation.z),
            targetLocation: movement.targetLocation,
            duration: Math.max(1, movement.duration - Math.max(0, movement.elapsed)),
            elapsed: 0,
            anchorObject,
            anchorOffset: new Vector3d(0, 0, movement.location.z - anchorLocation.z)
        };
    }

    private getWiredFurniAnchorObject(movement: WiredFurniMovementData): IRoomObjectController | null
    {
        const roomEngine = this._roomEngine;

        if(!roomEngine) return null;

        if(!movement || !movement.anchorId) return null;

        switch(movement.anchorType)
        {
            case RoomMessageHandler.WIRED_FURNI_ANCHOR_USER:
                return roomEngine.getRoomObjectUser(this._currentRoomId, movement.anchorId);
            case RoomMessageHandler.WIRED_FURNI_ANCHOR_FURNI:
                return roomEngine.getRoomObjectFloor(this._currentRoomId, movement.anchorId);
            default:
                return null;
        }
    }

    private applyWiredUserMovement(movement: WiredUserMovementData, furniMovements: WiredFurniMovementData[] | null = null): void
    {
        const roomEngine = this._roomEngine;

        if(!roomEngine) return;

        const isSlide = (movement.movementType === ObjectRolling.SLIDE);
        const object = roomEngine.getRoomObjectUser(this._currentRoomId, movement.id);
        const currentPosture = object?.model?.getValue<string>(RoomObjectVariable.FIGURE_POSTURE);
        const seatOffset = wiredMovementSeatOffset(movement.movementType, currentPosture, object?.model?.getValue<number>(RoomObjectVariable.FIGURE_VERTICAL_OFFSET));
        const location = seatOffset ? new Vector3d(movement.location.x, movement.location.y, (movement.location.z + seatOffset)) : movement.location;
        const targetLocation = seatOffset ? new Vector3d(movement.targetLocation.x, movement.targetLocation.y, (movement.targetLocation.z + seatOffset)) : movement.targetLocation;

        this.trackWiredUserMovement(movement.id, location, targetLocation, movement.duration);

        // A rider follows the furni it sits or stands on: each side of a chained ride queued its own slides, so the
        // rider ran a few hops ahead of or behind its seat or tile.
        const seatId = wiredSeatAnchorId(movement.movementType, currentPosture, movement, furniMovements, (id) => this.getWiredSeatFootprint(id));
        const seatMovement = ((seatId !== null) && furniMovements) ? (furniMovements.find(furni => furni && (furni.id === seatId)) ?? null) : null;
        const seatObject = seatMovement ? roomEngine.getRoomObjectFloor(this._currentRoomId, seatMovement.id) : null;
        const seatAnchorOffset = (seatObject && seatMovement)
            ? new Vector3d(
                (targetLocation.x - seatMovement.targetLocation.x),
                (targetLocation.y - seatMovement.targetLocation.y),
                (targetLocation.z - seatMovement.targetLocation.z))
            : null;

        roomEngine.updateRoomObjectUserLocation(
            this._currentRoomId,
            movement.id,
            location,
            targetLocation,
            false,
            seatOffset,
            new Vector3d(movement.bodyDirection),
            movement.headDirection,
            true,
            isSlide,
            movement.duration,
            seatObject,
            seatAnchorOffset);

        if(object && object.type !== RoomObjectUserType.MONSTER_PLANT)
        {
            const posture = wiredMovementPosture(movement.movementType, currentPosture);

            if(posture) roomEngine.updateRoomObjectUserPosture(this._currentRoomId, movement.id, posture);
        }
    }

    /** The tiles a floor furni covers from its origin, its size turned with it. */
    private getWiredSeatFootprint(id: number): { width: number, length: number } | null
    {
        const roomEngine = this._roomEngine;

        if(!roomEngine) return null;

        const furni = roomEngine.getRoomObjectFloor(this._currentRoomId, id);
        const model = furni?.model;

        if(!model) return null;

        const sizeX = Math.max(1, (model.getValue<number>(RoomObjectVariable.FURNITURE_SIZE_X) || 1));
        const sizeY = Math.max(1, (model.getValue<number>(RoomObjectVariable.FURNITURE_SIZE_Y) || 1));
        const turned = ((Math.round(((furni.getDirection()?.x || 0) % 360) / 90) % 2) !== 0);

        return turned ? { width: sizeY, length: sizeX } : { width: sizeX, length: sizeY };
    }

    private trackWiredUserMovement(id: number, location: IVector3D, targetLocation: IVector3D, duration: number): void
    {
        this._activeWiredUserMovements.set(id, {
            expiresAt: Date.now() + Math.max(duration, 1) + RoomMessageHandler.WIRED_MOVEMENT_STATUS_GRACE,
            sourceX: location.x,
            sourceY: location.y,
            sourceZ: location.z,
            targetX: targetLocation.x,
            targetY: targetLocation.y,
            targetZ: targetLocation.z
        });
    }

    private shouldSuppressWiredStatusLocation(status: RoomUnitStatusMessage): boolean
    {
        const activeMovement = this._activeWiredUserMovements.get(status.id);

        if(!activeMovement) return false;

        if(activeMovement.expiresAt <= Date.now())
        {
            this._activeWiredUserMovements.delete(status.id);

            return false;
        }

        if(this.shouldDiscardWiredStatusLocation(status, activeMovement)
            || !!this.getMatchedWiredStatusTargetLocation(status, activeMovement))
        {
            this._activeWiredUserMovements.delete(status.id);

            return false;
        }

        return true;
    }

    private getReleasedWiredStatusLocation(status: RoomUnitStatusMessage): IVector3D | null
    {
        const activeMovement = this._activeWiredUserMovements.get(status.id);

        if(!activeMovement) return null;

        if(activeMovement.expiresAt <= Date.now()) return null;

        if(this.shouldDiscardWiredStatusLocation(status, activeMovement)) return null;

        return this.getMatchedWiredStatusTargetLocation(status, activeMovement);
    }

    private getMatchedWiredStatusTargetLocation(status: RoomUnitStatusMessage, activeMovement: { expiresAt: number, sourceX: number, sourceY: number, sourceZ: number, targetX: number, targetY: number, targetZ: number }): IVector3D | null
    {
        if(this.matchesWiredMovementTarget(status.x, status.y, (status.z + status.height), activeMovement))
        {
            return new Vector3d(activeMovement.targetX, activeMovement.targetY, activeMovement.targetZ);
        }

        if(status.didMove && this.matchesWiredMovementTarget(status.targetX, status.targetY, status.targetZ, activeMovement))
        {
            return new Vector3d(activeMovement.targetX, activeMovement.targetY, activeMovement.targetZ);
        }

        return null;
    }

    private shouldDiscardWiredStatusLocation(status: RoomUnitStatusMessage, activeMovement: { expiresAt: number, sourceX: number, sourceY: number, sourceZ: number, targetX: number, targetY: number, targetZ: number }): boolean
    {
        if(!status.didMove)
        {
            return !this.matchesWiredMovementSource(status.x, status.y, (status.z + status.height), activeMovement)
                && !this.matchesWiredMovementTarget(status.x, status.y, (status.z + status.height), activeMovement);
        }

        return !this.matchesWiredMovementSource(status.x, status.y, (status.z + status.height), activeMovement)
            && !this.matchesWiredMovementTarget(status.x, status.y, (status.z + status.height), activeMovement)
            && !this.matchesWiredMovementSource(status.targetX, status.targetY, status.targetZ, activeMovement)
            && !this.matchesWiredMovementTarget(status.targetX, status.targetY, status.targetZ, activeMovement);
    }

    private matchesWiredMovementSource(x: number, y: number, z: number, activeMovement: { expiresAt: number, sourceX: number, sourceY: number, sourceZ: number, targetX: number, targetY: number, targetZ: number }): boolean
    {
        if(!activeMovement) return false;

        return this.matchesWiredMovementLocation(x, y, z, activeMovement.sourceX, activeMovement.sourceY, activeMovement.sourceZ);
    }

    private matchesWiredMovementTarget(x: number, y: number, z: number, activeMovement: { expiresAt: number, sourceX: number, sourceY: number, sourceZ: number, targetX: number, targetY: number, targetZ: number }): boolean
    {
        if(!activeMovement) return false;

        return this.matchesWiredMovementLocation(x, y, z, activeMovement.targetX, activeMovement.targetY, activeMovement.targetZ);
    }

    private matchesWiredMovementLocation(x: number, y: number, z: number, movementX: number, movementY: number, movementZ: number): boolean
    {
        return ((x === movementX)
            && (y === movementY)
            && (Math.abs(z - movementZ) <= RoomMessageHandler.WIRED_MOVEMENT_Z_EPSILON));
    }

    private applyWiredUserDirectionUpdate(update: WiredUserDirectionUpdateData): void
    {
        const roomEngine = this._roomEngine;

        if(!roomEngine) return;

        const userObject = roomEngine.getRoomObjectUser(this._currentRoomId, update.id);

        if(!userObject) return;

        userObject.setDirection(new Vector3d(update.bodyDirection));

        const model = userObject.model;

        if(!model) return;

        model.setValue(RoomObjectVariable.HEAD_DIRECTION, update.headDirection);
    }

    private onObjectsDataUpdateEvent(event: ObjectsDataUpdateEvent): void
    {
        if(!(event instanceof ObjectsDataUpdateEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        for(const object of parser.objects)
        {
            this._roomEngine.updateRoomObjectFloor(this._currentRoomId, object.id, null, null, object.state, object.data);
        }

        this.applyConfInvisStateToFloorObjects();
        this.applyAreaHideStateToFloorObjects();
    }

    private onFurnitureAliasesEvent(event: FurnitureAliasesEvent): void
    {
        if(!(event instanceof FurnitureAliasesEvent) || !event.connection || !this._roomEngine) return;

        event.connection.send(new GetRoomEntryDataMessageComposer());
    }

    private onFurnitureFloorAddEvent(event: FurnitureFloorAddEvent): void
    {
        if(!(event instanceof FurnitureFloorAddEvent) || !event.connection || !this._roomEngine) return;

        const item = event.getParser().item;

        if(!item) return;

        this._catchUp?.floorItems.add(item.itemId);
        this.addRoomObjectFurnitureFloor(this._currentRoomId, item);
        this.applyConfInvisStateToFloorObjects([ item.itemId ]);
        this.applyAreaHideStateToFloorObjects([ item.itemId ]);
    }

    private onFurnitureFloorEvent(event: FurnitureFloorEvent): void
    {
        if(!(event instanceof FurnitureFloorEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        const totalObjects = parser.items.length;

        let iterator = 0;

        while(iterator < totalObjects)
        {
            const object = parser.items[iterator];

            if(object && !this.catchUpFloorItem(object)) this.addRoomObjectFurnitureFloor(this._currentRoomId, object);

            iterator++;
        }

        this.applyConfInvisStateToFloorObjects();
        this.applyAreaHideStateToFloorObjects();
        this.scheduleAreaHideReapply(this._currentRoomId);
    }

    private onFurnitureFloorRemoveEvent(event: FurnitureFloorRemoveEvent): void
    {
        if(!(event instanceof FurnitureFloorRemoveEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        if(parser.delay > 0)
        {
            // The removal belongs to the room it was sent for: leaving it, or disposing the handler,
            // cancels the timer, which would otherwise remove an item with the same id in the next room.
            const timeout = setTimeout(() =>
            {
                this._delayedFloorRemovals.delete(timeout);

                if(!this._roomEngine) return;

                this._activeConfInvisHiddenItemIds.delete(parser.itemId);
                this.removeAreaHideController(parser.itemId);
                this._roomEngine.removeRoomObjectFloor(this._currentRoomId, parser.itemId, (parser.isExpired) ? -1 : parser.userId, true);
                this.applyAreaHideStateToRoomObjects();
            }, parser.delay);

            this._delayedFloorRemovals.add(timeout);
        }
        else
        {
            this._activeConfInvisHiddenItemIds.delete(parser.itemId);
            this.removeAreaHideController(parser.itemId);
            this._roomEngine.removeRoomObjectFloor(this._currentRoomId, parser.itemId, (parser.isExpired) ? -1 : parser.userId, true);
            this.applyAreaHideStateToRoomObjects();
        }
    }

    /**
     * `ObjectRemoveMultiple` (1451). The official
     * `class_1902.onObjectRemoveMultiple` disposes every floor object of the
     * batch and refreshes the tile object map once at the end, instead of once
     * per item as the single remove does.
     */
    private onObjectRemoveMultipleEvent(event: ObjectRemoveMultipleEvent): void
    {
        if(!(event instanceof ObjectRemoveMultipleEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        for(const itemId of parser.ids)
        {
            this._activeConfInvisHiddenItemIds.delete(itemId);
            this.removeAreaHideController(itemId);
            this._roomEngine.removeRoomObjectFloor(this._currentRoomId, itemId, parser.pickerId, false);
        }

        this._roomEngine.refreshTileObjectMap(this._currentRoomId, 'RoomMessageHandler.onObjectRemoveMultipleEvent()');
        this.applyAreaHideStateToRoomObjects();
    }

    /**
     * `ItemRemoveMultiple` (2204), the wall-item twin of the batch above
     * (`class_1902.onItemRemoveMultiple`).
     */
    private onItemRemoveMultipleEvent(event: ItemRemoveMultipleEvent): void
    {
        if(!(event instanceof ItemRemoveMultipleEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        for(const itemId of parser.itemIds) this._roomEngine.removeRoomObjectWall(this._currentRoomId, itemId, parser.pickerId);

        this.applyAreaHideStateToWallObjects();
    }

    /**
     * `ItemsStateUpdate` (3697): the batched form of the single wall-item data
     * update (`class_1902.onItemsStateUpdate`).
     */
    private onItemsStateUpdateEvent(event: ItemsStateUpdateEvent): void
    {
        if(!(event instanceof ItemsStateUpdateEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        const updatedIds: number[] = [];

        for(const item of parser.items)
        {
            this._roomEngine.updateRoomObjectWallItemData(this._currentRoomId, item.id, item.itemData);
            updatedIds.push(item.id);
        }

        if(updatedIds.length) this.applyAreaHideStateToWallObjects(updatedIds);
    }

    private onFurnitureFloorUpdateEvent(event: FurnitureFloorUpdateEvent): void
    {
        if(!(event instanceof FurnitureFloorUpdateEvent) || !event.connection || !this._roomEngine) return;

        const item = event.getParser().item;

        if(!item || !item.data) return;

        this.updateFloorItem(item);
        this.applyConfInvisStateToFloorObjects([ item.itemId ]);
        this.applyAreaHideStateToFloorObjects([ item.itemId ]);
    }

    /** Puts a furni that already stands in the room as the server has it; false when it is not there. */
    private updateFloorItem(item: FurnitureFloorDataParser): boolean
    {
        if(!this._roomEngine || !item.data) return false;

        const location: IVector3D = new Vector3d(item.x, item.y, item.z);
        const direction: IVector3D = new Vector3d(item.direction);

        const present = this._roomEngine.updateRoomObjectFloor(this._currentRoomId, item.itemId, location, direction, item.data.state, item.data, item.extra);

        this._roomEngine.updateRoomObjectFloorHeight(this._currentRoomId, item.itemId, item.stackHeight);
        this._roomEngine.updateRoomObjectFloorExpiration(this._currentRoomId, item.itemId, item.expires);

        return present;
    }

    private catchUpFloorItem(item: FurnitureFloorDataParser): boolean
    {
        if(!this._catchUp) return false;

        this._catchUp.floorItems.add(item.itemId);

        return this.updateFloorItem(item);
    }

    private catchUpWallItem(item: FurnitureWallDataParser): boolean
    {
        if(!this._catchUp) return false;

        this._catchUp.wallItems.add(item.itemId);

        return this.updateWallItem(item);
    }

    private onConfInvisStateMessageEvent(event: ConfInvisStateMessageEvent): void
    {
        if(!(event instanceof ConfInvisStateMessageEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser?.stateData) return;
        if(parser.stateData.roomId !== this._currentRoomId) return;

        this.finishCatchUp();

        this._isConfInvisControlActive = parser.stateData.active;
        this._activeConfInvisHiddenItemIds = new Set<number>(parser.stateData.hiddenItemIds);
        this.applyConfInvisStateToFloorObjects();
        this.applyAreaHideStateToRoomObjects();
        this.scheduleConfInvisReapply(parser.stateData.roomId);
        this.scheduleAreaHideReapply(parser.stateData.roomId);
    }

    private applyConfInvisStateToFloorObjects(itemIds?: number[]): void
    {
        const floorObjects = ((this._roomEngine as any)?.getRoomObjects?.(this._currentRoomId, RoomObjectCategory.FLOOR) as IRoomObject[]) ?? [];

        if(!floorObjects?.length) return;

        const scopedIds = itemIds?.length ? new Set<number>(itemIds) : null;

        for(const roomObject of floorObjects)
        {
            if(!roomObject?.model) continue;
            if(scopedIds && !scopedIds.has(roomObject.id)) continue;

            roomObject.model.setValue(RoomObjectVariable.FURNITURE_CONF_INVIS_HIDDEN, this._activeConfInvisHiddenItemIds.has(roomObject.id) ? 1 : 0);
        }
    }

    private scheduleConfInvisReapply(roomId: number): void
    {
        this.clearConfInvisReapplyTimeouts();

        const retryDelays = [ 0, 50, 150, 300, 600, 1000 ];

        for(const delay of retryDelays)
        {
            const timeout = setTimeout(() =>
            {
                if(roomId !== this._currentRoomId) return;

                this.applyConfInvisStateToFloorObjects();
            }, delay);

            this._confInvisReapplyTimeouts.push(timeout);
        }
    }

    private clearDelayedFloorRemovals(): void
    {
        for(const timeout of this._delayedFloorRemovals)
        {
            clearTimeout(timeout);
        }

        this._delayedFloorRemovals.clear();
    }

    private clearConfInvisReapplyTimeouts(): void
    {
        if(!this._confInvisReapplyTimeouts.length) return;

        for(const timeout of this._confInvisReapplyTimeouts)
        {
            clearTimeout(timeout);
        }

        this._confInvisReapplyTimeouts = [];
    }

    private onFurnitureWallAddEvent(event: FurnitureWallAddEvent): void
    {
        if(!(event instanceof FurnitureWallAddEvent) || !event.connection || !this._roomEngine) return;

        const data = event.getParser().item;

        if(!data) return;

        this._catchUp?.wallItems.add(data.itemId);
        this.addRoomObjectFurnitureWall(this._currentRoomId, data);
        this.applyAreaHideStateToWallObjects([ data.itemId ]);
    }

    private onFurnitureWallEvent(event: FurnitureWallEvent): void
    {
        if(!(event instanceof FurnitureWallEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        const totalObjects = parser.items.length;

        let iterator = 0;

        while(iterator < totalObjects)
        {
            const data = parser.items[iterator];

            if(data && !this.catchUpWallItem(data)) this.addRoomObjectFurnitureWall(this._currentRoomId, data);

            iterator++;
        }

        if(this._catchUp) this._catchUp.itemsArrived = true;

        this.applyAreaHideStateToWallObjects();
        this.scheduleAreaHideReapply(this._currentRoomId);
    }

    private onFurnitureWallRemoveEvent(event: FurnitureWallRemoveEvent): void
    {
        if(!(event instanceof FurnitureWallRemoveEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        this._roomEngine.removeRoomObjectWall(this._currentRoomId, parser.itemId, parser.userId);
        this.applyAreaHideStateToWallObjects();
    }

    private onFurnitureWallUpdateEvent(event: FurnitureWallUpdateEvent): void
    {
        if(!(event instanceof FurnitureWallUpdateEvent) || !event.connection || !this._roomEngine) return;

        const item = event.getParser().item;

        if(!item || !this.updateWallItem(item)) return;

        this.applyAreaHideStateToWallObjects([ item.itemId ]);
    }

    /** Puts a wall item that already hangs in the room as the server has it; false when it is not there. */
    private updateWallItem(item: FurnitureWallDataParser): boolean
    {
        const wallGeometry = this._roomEngine?.getLegacyWallGeometry(this._currentRoomId);

        if(!this._roomEngine || !wallGeometry) return false;

        const location = wallGeometry.getLocation(item.width, item.height, item.localX, item.localY, item.direction);
        const direction = new Vector3d(wallGeometry.getDirection(item.direction));

        const present = this._roomEngine.updateRoomObjectWall(this._currentRoomId, item.itemId, location, direction, item.state, item.stuffData);

        this._roomEngine.updateRoomObjectWallExpiration(this._currentRoomId, item.itemId, item.secondsToExpiration);

        return present;
    }

    private onFurnitureDataEvent(event: FurnitureDataEvent): void
    {
        if(!(event instanceof FurnitureDataEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser.objectData) return;

        this._roomEngine.updateRoomObjectFloor(this._currentRoomId, parser.furnitureId, null, null, parser.objectData.state, parser.objectData);
        this.applyConfInvisStateToFloorObjects([ parser.furnitureId ]);
        this.applyAreaHideStateToFloorObjects([ parser.furnitureId ]);
    }

    private onItemDataUpdateMessageEvent(event: ItemDataUpdateMessageEvent): void
    {
        if(!(event instanceof ItemDataUpdateMessageEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        this._roomEngine.updateRoomObjectWallItemData(this._currentRoomId, parser.furnitureId, parser.data);
        this.applyAreaHideStateToWallObjects([ parser.furnitureId ]);
    }

    private onOneWayDoorStatusMessageEvent(event: OneWayDoorStatusMessageEvent): void
    {
        if(!(event instanceof OneWayDoorStatusMessageEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        this._roomEngine.updateRoomObjectFloor(this._currentRoomId, parser.itemId, null, null, parser.state, new LegacyDataType());
        this.applyConfInvisStateToFloorObjects([ parser.itemId ]);
        this.applyAreaHideStateToFloorObjects([ parser.itemId ]);
    }

    private onAreaHideMessageEvent(event: AreaHideMessageEvent): void
    {
        if(!(event instanceof AreaHideMessageEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();
        const areaData = parser.areaData;

        if(!areaData) return;

        this._roomEngine.updateAreaHide(this._currentRoomId, areaData.furniId, areaData.on, areaData.rootX, areaData.rootY, areaData.width, areaData.length, areaData.invert);

        if(areaData.on)
        {
            this._activeAreaHideControllers.set(areaData.furniId, {
                rootX: areaData.rootX,
                rootY: areaData.rootY,
                width: areaData.width,
                length: areaData.length,
                invert: areaData.invert,
                wallItems: areaData.wallItems,
                invisibility: areaData.invisibility
            });
        }
        else
        {
            this._activeAreaHideControllers.delete(areaData.furniId);
        }

        this.applyAreaHideStateToRoomObjects();
        this.scheduleAreaHideReapply(this._currentRoomId);
    }

    private onDiceValueMessageEvent(event: DiceValueMessageEvent): void
    {
        if(!(event instanceof DiceValueMessageEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        this._roomEngine.updateRoomObjectFloor(this._currentRoomId, parser.itemId, null, null, parser.value, new LegacyDataType());
        this.applyConfInvisStateToFloorObjects([ parser.itemId ]);
        this.applyAreaHideStateToFloorObjects([ parser.itemId ]);
    }

    private onRecolorFurniUpdateEvent(event: RecolorFurniUpdateEvent): void
    {
        if(!(event instanceof RecolorFurniUpdateEvent) || !event.connection || !this._roomEngine) return;

        for(const update of event.getParser().updates)
        {
            for(const furniId of update.furniIds)
            {
                const roomObject = this._roomEngine.getRoomObjectFloor(this._currentRoomId, furniId);

                if(!roomObject?.model) continue;

                const data = new MapDataType();
                const state = roomObject.getState(0);

                if(roomObject.model.getValue<number>(RoomObjectVariable.FURNITURE_DATA_FORMAT) === MapDataType.FORMAT_KEY) data.initializeFromRoomObjectModel(roomObject.model);
                else data.setValue('state', String(state));

                data.setValue('r', String(update.red));
                data.setValue('g', String(update.green));
                data.setValue('b', String(update.blue));

                this._roomEngine.updateRoomObjectFloor(this._currentRoomId, furniId, null, null, state, data);
            }
        }
    }

    /**
     * A floor item left the room. When it was a switched-on area hider its floor hole goes with it,
     * so the floor does not stay cut open until the room is reloaded.
     */
    private removeAreaHideController(itemId: number): void
    {
        if(!this._activeAreaHideControllers.delete(itemId)) return;

        this._roomEngine?.updateAreaHide(this._currentRoomId, itemId, false, 0, 0, 0, 0, false);
    }

    private applyAreaHideStateToRoomObjects(floorItemIds?: number[], wallItemIds?: number[]): void
    {
        this.applyAreaHideStateToFloorObjects(floorItemIds);
        this.applyAreaHideStateToWallObjects(wallItemIds);
    }

    private applyAreaHideStateToFloorObjects(itemIds?: number[]): void
    {
        const floorObjects = ((this._roomEngine as any)?.getRoomObjects?.(this._currentRoomId, RoomObjectCategory.FLOOR) as IRoomObject[]) ?? [];

        if(!floorObjects?.length) return;

        const scopedIds = itemIds?.length ? new Set<number>(itemIds) : null;

        for(const roomObject of floorObjects)
        {
            if(!roomObject?.model) continue;
            if(scopedIds && !scopedIds.has(roomObject.id)) continue;

            roomObject.model.setValue(RoomObjectVariable.FURNITURE_AREA_HIDE_HIDDEN, this.shouldHideRoomObjectByAreaHide(roomObject, RoomObjectCategory.FLOOR) ? 1 : 0);
        }
    }

    private applyAreaHideStateToWallObjects(itemIds?: number[]): void
    {
        const wallObjects = ((this._roomEngine as any)?.getRoomObjects?.(this._currentRoomId, RoomObjectCategory.WALL) as IRoomObject[]) ?? [];

        if(!wallObjects?.length) return;

        const scopedIds = itemIds?.length ? new Set<number>(itemIds) : null;

        for(const roomObject of wallObjects)
        {
            if(!roomObject?.model) continue;
            if(scopedIds && !scopedIds.has(roomObject.id)) continue;

            roomObject.model.setValue(RoomObjectVariable.FURNITURE_AREA_HIDE_HIDDEN, this.shouldHideRoomObjectByAreaHide(roomObject, RoomObjectCategory.WALL) ? 1 : 0);
        }
    }

    private shouldHideRoomObjectByAreaHide(roomObject: IRoomObject, category: number): boolean
    {
        if(!roomObject?.model) return false;

        const controllerState = this.getAreaHideControllerStateFromObject(roomObject, category);

        if(controllerState)
        {
            return (controllerState.invisibility && this._isConfInvisControlActive);
        }

        if(!this._activeAreaHideControllers.size) return false;

        for(const activeState of this._activeAreaHideControllers.values())
        {
            if((activeState.width <= 0) || (activeState.length <= 0)) continue;
            if((category === RoomObjectCategory.WALL) && !activeState.wallItems) continue;

            const intersectsArea = (category === RoomObjectCategory.WALL)
                ? this.isWallObjectInsideArea(roomObject, activeState)
                : this.doesFloorObjectIntersectArea(roomObject, activeState);
            const shouldHide = (activeState.invert ? !intersectsArea : intersectsArea);

            if(shouldHide) return true;
        }

        return false;
    }

    private doesFloorObjectIntersectArea(roomObject: IRoomObject, areaState: AreaHideControllerState): boolean
    {
        if(!roomObject?.model) return false;

        const location = roomObject.getLocation();

        if(!location) return false;

        let sizeX = roomObject.model.getValue<number>(RoomObjectVariable.FURNITURE_SIZE_X);
        let sizeY = roomObject.model.getValue<number>(RoomObjectVariable.FURNITURE_SIZE_Y);

        if(!sizeX || (sizeX < 1)) sizeX = 1;
        if(!sizeY || (sizeY < 1)) sizeY = 1;

        const direction = roomObject.getDirection();
        // Whole quarter turns, as the tile map counts them: without the trunc 90 degrees gave 1.5 and a turned furni never
        // swapped its sides.
        const directionQuarterTurns = Math.trunc((((Math.trunc(((direction?.x ?? 0) + 45)) % 360) + 360) % 360) / 90);

        if((directionQuarterTurns === 1) || (directionQuarterTurns === 3))
        {
            [ sizeX, sizeY ] = [ sizeY, sizeX ];
        }

        const objectMinX = location.x;
        const objectMinY = location.y;
        const objectMaxX = objectMinX + sizeX;
        const objectMaxY = objectMinY + sizeY;
        const areaMinX = areaState.rootX;
        const areaMinY = areaState.rootY;
        const areaMaxX = areaMinX + areaState.width;
        const areaMaxY = areaMinY + areaState.length;

        return (objectMinX < areaMaxX)
            && (objectMaxX > areaMinX)
            && (objectMinY < areaMaxY)
            && (objectMaxY > areaMinY);
    }

    private isWallObjectInsideArea(roomObject: IRoomObject, areaState: AreaHideControllerState): boolean
    {
        const location = roomObject?.getLocation();

        if(!location) return false;

        const xCandidates = Array.from(new Set([ Math.floor(location.x), Math.ceil(location.x), Math.round(location.x) ]));
        const yCandidates = Array.from(new Set([ Math.floor(location.y), Math.ceil(location.y), Math.round(location.y) ]));

        for(const x of xCandidates)
        {
            for(const y of yCandidates)
            {
                if((x >= areaState.rootX)
                    && (x < (areaState.rootX + areaState.width))
                    && (y >= areaState.rootY)
                    && (y < (areaState.rootY + areaState.length)))
                {
                    return true;
                }
            }
        }

        return false;
    }

    private getAreaHideControllerStateFromObject(roomObject: IRoomObject, category: number): AreaHideControllerState | null
    {
        if(!roomObject?.model || (category !== RoomObjectCategory.FLOOR)) return null;

        if(this._activeAreaHideControllers.has(roomObject.id))
        {
            return this._activeAreaHideControllers.get(roomObject.id) ?? null;
        }

        if(!this.isAreaHideControllerObject(roomObject)) return null;

        return {
            rootX: (roomObject.model.getValue<number>(RoomObjectVariable.FURNITURE_AREA_HIDE_ROOT_X) ?? 0),
            rootY: (roomObject.model.getValue<number>(RoomObjectVariable.FURNITURE_AREA_HIDE_ROOT_Y) ?? 0),
            width: (roomObject.model.getValue<number>(RoomObjectVariable.FURNITURE_AREA_HIDE_WIDTH) ?? 0),
            length: (roomObject.model.getValue<number>(RoomObjectVariable.FURNITURE_AREA_HIDE_LENGTH) ?? 0),
            invert: (roomObject.model.getValue<number>(RoomObjectVariable.FURNITURE_AREA_HIDE_INVERT) === 1),
            wallItems: (roomObject.model.getValue<number>(RoomObjectVariable.FURNITURE_AREA_HIDE_WALL_ITEMS) === 1),
            invisibility: (roomObject.model.getValue<number>(RoomObjectVariable.FURNITURE_AREA_HIDE_INVISIBILITY) === 1)
        };
    }

    private isAreaHideControllerObject(roomObject: IRoomObject): boolean
    {
        if(!roomObject?.model) return false;

        const furniData = GetSessionDataManager().getFloorItemDataByName(roomObject.type);
        const customParams = (furniData?.customParams || '').toLowerCase();

        if(customParams.includes('area_hide_control') || customParams.includes('wf_conf_area_hide') || customParams.includes('conf_area_hide'))
        {
            return true;
        }

        // Only FurnitureAreaHideLogic (logic furniture_area_hide) writes the area into the model; any
        // other int-array furni with eight or more values is not an area hider.
        return (roomObject.model.getValue<number>(RoomObjectVariable.FURNITURE_AREA_HIDE_ROOT_X) !== undefined);
    }

    private scheduleAreaHideReapply(roomId: number): void
    {
        this.clearAreaHideReapplyTimeouts();

        const retryDelays = [ 0, 50, 150, 300, 600, 1000 ];

        for(const delay of retryDelays)
        {
            const timeout = setTimeout(() =>
            {
                if(roomId !== this._currentRoomId) return;

                this.applyAreaHideStateToRoomObjects();
            }, delay);

            this._areaHideReapplyTimeouts.push(timeout);
        }
    }

    private clearAreaHideReapplyTimeouts(): void
    {
        if(!this._areaHideReapplyTimeouts.length) return;

        for(const timeout of this._areaHideReapplyTimeouts)
        {
            clearTimeout(timeout);
        }

        this._areaHideReapplyTimeouts = [];
    }

    private onRoomUnitDanceEvent(event: RoomUnitDanceEvent): void
    {
        if(!(event instanceof RoomUnitDanceEvent) || !event.connection || !this._roomEngine) return;

        this._roomEngine.updateRoomObjectUserAction(this._currentRoomId, event.getParser().unitId, RoomObjectVariable.FIGURE_DANCE, event.getParser().danceId);
    }

    private onRoomUnitEffectEvent(event: RoomUnitEffectEvent): void
    {
        if(!(event instanceof RoomUnitEffectEvent) || !event.connection || !this._roomEngine) return;

        this._roomEngine.updateRoomObjectUserEffect(this._currentRoomId, event.getParser().unitId, event.getParser().effectId, event.getParser().delay);
    }

    private onRoomUnitEvent(event: RoomUnitEvent): void
    {
        if(!(event instanceof RoomUnitEvent) || !event.connection || !this._roomEngine) return;

        const users = event.getParser().users;

        if(!users || !users.length) return;

        for(const user of users)
        {
            if(!user) continue;

            this._catchUp?.units.add(user.roomIndex);

            const location = new Vector3d(user.x, user.y, user.z);
            const direction = new Vector3d(user.dir);

            if(user.webID > 0)
            {
                const identity = `${ user.userType }_${ user.webID }`;
                const previousRoomIndex = this._roomUnitIndexByIdentity.get(identity);

                if((previousRoomIndex !== undefined) && (previousRoomIndex !== user.roomIndex))
                {
                    this._activeRoomUserWalks.delete(previousRoomIndex);
                    this._jumpingUnitIds.delete(previousRoomIndex);
                    this._walkingUnitIds.delete(previousRoomIndex);
                    this._roomEngine.removeRoomObjectUser(this._currentRoomId, previousRoomIndex);
                }

                this._roomUnitIndexByIdentity.set(identity, user.roomIndex);
            }

            this._roomEngine.addRoomObjectUser(this._currentRoomId, user.roomIndex, location, direction, user.dir, user.userType, user.figure);

            if((RoomObjectUserType.getTypeString(user.userType) === RoomObjectUserType.USER) && (user.webID === this._ownUserId) && !this._catchUp)
            {
                this._roomEngine.setRoomSessionOwnUser(this._currentRoomId, user.roomIndex);
                this._roomEngine.updateRoomObjectUserOwn(this._currentRoomId, user.roomIndex);
            }

            this._roomEngine.updateRoomObjectUserFigure(this._currentRoomId, user.roomIndex, user.figure, user.sex, user.subType, user.isRiding);

            if(RoomObjectUserType.getTypeString(user.userType) === RoomObjectUserType.PET)
            {
                if(this._roomEngine.getPetTypeId(user.figure) === PetType.MONSTERPLANT)
                {
                    this._roomEngine.updateRoomObjectUserPosture(this._currentRoomId, user.roomIndex, user.petPosture);
                }
            }

            this._roomEngine.updateRoomObjectUserAction(this._currentRoomId, user.roomIndex, RoomObjectVariable.FIGURE_IS_MUTED, (((RoomObjectUserType.getTypeString(user.userType) === RoomObjectUserType.USER) && GetSessionDataManager().isUserIgnored(user.webID)) ? 1 : 0));

            // Pets and bots have ids too; only users can be on the block list.
            if((RoomObjectUserType.getTypeString(user.userType) === RoomObjectUserType.USER) && (user.webID > 0))
            {
                this._roomEngine.updateRoomObjectUserAction(this._currentRoomId, user.roomIndex, RoomObjectVariable.FIGURE_IS_BLOCKED, (GetSessionDataManager().isBlocked(user.webID) ? 1 : 0));
            }
        }

        this.updateGuideMarker();
    }

    private onRoomUnitExpressionEvent(event: RoomUnitExpressionEvent): void
    {
        if(!(event instanceof RoomUnitExpressionEvent) || !event.connection || !this._roomEngine) return;

        this._roomEngine.updateRoomObjectUserAction(this._currentRoomId, event.getParser().unitId, RoomObjectVariable.FIGURE_EXPRESSION, event.getParser().expression);
    }

    private onRoomUseHabbiconEvent(event: RoomUseHabbiconEvent): void
    {
        if(!(event instanceof RoomUseHabbiconEvent) || !event.connection || !this._roomEngine) return;

        this._roomEngine.updateRoomObjectUserAction(this._currentRoomId, event.getParser().unitId, RoomObjectVariable.FIGURE_HABBICON, event.getParser().habbiconId);
    }

    private onRoomUnitHandItemEvent(event: RoomUnitHandItemEvent): void
    {
        if(!(event instanceof RoomUnitHandItemEvent) || !event.connection || !this._roomEngine) return;

        this._roomEngine.updateRoomObjectUserAction(this._currentRoomId, event.getParser().unitId, RoomObjectVariable.FIGURE_CARRY_OBJECT, event.getParser().handId);
    }

    private onRoomUnitIdleEvent(event: RoomUnitIdleEvent): void
    {
        if(!(event instanceof RoomUnitIdleEvent) || !event.connection || !this._roomEngine) return;

        this._roomEngine.updateRoomObjectUserAction(this._currentRoomId, event.getParser().unitId, RoomObjectVariable.FIGURE_SLEEP, (event.getParser().isIdle ? 1 : 0));
    }

    private onRoomUnitInfoEvent(event: RoomUnitInfoEvent): void
    {
        if(!(event instanceof RoomUnitInfoEvent) || !event.connection || !this._roomEngine) return;

        this._roomEngine.updateRoomObjectUserFigure(this._currentRoomId, event.getParser().unitId, event.getParser().figure, event.getParser().gender);
    }

    private onRoomUnitNumberEvent(event: RoomUnitNumberEvent): void
    {
        if(!(event instanceof RoomUnitNumberEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        this._roomEngine.updateRoomObjectUserAction(this._currentRoomId, parser.unitId, RoomObjectVariable.FIGURE_NUMBER_VALUE, parser.value);
    }

    private onRoomUnitRemoveEvent(event: RoomUnitRemoveEvent): void
    {
        if(!(event instanceof RoomUnitRemoveEvent) || !event.connection || !this._roomEngine) return;

        this.removeUnit(event.getParser().unitId);
        this.updateGuideMarker();
    }

    private removeUnit(unitId: number): void
    {
        this._activeRoomUserWalks.delete(unitId);
        this._jumpingUnitIds.delete(unitId);
        this._walkingUnitIds.delete(unitId);

        for(const [identity, roomIndex] of this._roomUnitIndexByIdentity)
        {
            if(roomIndex === unitId)
            {
                this._roomUnitIndexByIdentity.delete(identity);

                break;
            }
        }

        this._roomEngine?.removeRoomObjectUser(this._currentRoomId, unitId);
    }

    private onRoomUnitStatusEvent(event: RoomUnitStatusEvent): void
    {
        if(!(event instanceof RoomUnitStatusEvent) || !event.connection || !this._roomEngine) return;

        const statuses = event.getParser().statuses;

        if(!statuses || !statuses.length) return;

        const roomInstance = this._roomEngine.getRoomInstance(this._currentRoomId);

        if(!roomInstance) return;

        const zScale = (roomInstance.model.getValue<number>(RoomVariableEnum.ROOM_Z_SCALE) || 1);

        for(const status of statuses)
        {
            if(!status) continue;

            let height = status.height;

            if(height) height = (height / zScale);

            const releasedWiredLocation = this.getReleasedWiredStatusLocation(status);
            const location = (releasedWiredLocation || new Vector3d(status.x, status.y, (status.z + height)));
            const direction = new Vector3d(status.direction);

            let goal: IVector3D | null = null;

            if(status.didMove) goal = new Vector3d(status.targetX, status.targetY, status.targetZ);

            this.trackRoomUserWalkStatus(status);

            if(!this.shouldSuppressWiredStatusLocation(status))
            {
                this._roomEngine.updateRoomObjectUserLocation(this._currentRoomId, status.id, location, goal, status.canStandUp, height, direction, status.headDirection);
            }

            // The own position is not stored for a reconnect any more: two synchronous storage writes on every step, for
            // spawn coordinates the server reads but never trusts (a re-entry keeps the server's own position).
            this._roomEngine.updateRoomObjectUserFlatControl(this._currentRoomId, status.id, null);

            let isPosture = true;
            let postureUpdate = false;
            let postureType = RoomObjectVariable.STD;
            let parameter = '';
            let moveUpdate = false;
            let swimUpdate = false;
            let jumpPosture = null;
            let jumpParameter = '';

            if(status.actions && status.actions.length)
            {
                for(const action of status.actions)
                {
                    if(!action) continue;

                    switch(action.action)
                    {
                        case 'flatctrl':
                            this._roomEngine.updateRoomObjectUserFlatControl(this._currentRoomId, status.id, action.value);
                            break;
                        case 'sign':
                            if(status.actions.length === 1) isPosture = false;

                            this._roomEngine.updateRoomObjectUserAction(this._currentRoomId, status.id, RoomObjectVariable.FIGURE_SIGN, parseInt(action.value));
                            break;
                        case 'gst':
                            if(status.actions.length === 1) isPosture = false;

                            this._roomEngine.updateRoomObjectUserPetGesture(this._currentRoomId, status.id, action.value);
                            break;
                        case 'wav':
                        case 'mv':
                            moveUpdate = true;
                            postureUpdate = true;
                            postureType = action.action;
                            parameter = action.value;
                            break;
                        case 'swim':
                            swimUpdate = true;
                            postureUpdate = true;
                            postureType = action.action;
                            parameter = action.value;
                            break;
                        case 'trd': break;
                        // AIR's wired status: it carries no posture, so it must not fall through to one.
                        case 'wf': break;
                        case 'jmp':
                        case 'jmp-in':
                        case 'jmp-out':
                            jumpPosture = action.action;
                            jumpParameter = action.value;
                            postureUpdate = true;
                            postureType = action.action;
                            parameter = action.value;
                            break;
                        default:
                            postureUpdate = true;
                            postureType = action.action;
                            parameter = action.value;
                            break;
                    }
                }
            }

            if(!moveUpdate && swimUpdate)
            {
                postureUpdate = true;
                postureType = 'float';
            }

            if(jumpPosture !== null)
            {
                postureUpdate = true;
                postureType = jumpPosture;
                parameter = jumpParameter;

                this._jumpingUnitIds.add(status.id);
            }
            else if(this._jumpingUnitIds.delete(status.id) && !postureUpdate)
            {
                postureUpdate = true;
                postureType = RoomObjectVariable.STD;
                parameter = '';
            }

            const posture = settleUnitPosture(postureUpdate, isPosture, this._walkingUnitIds.has(status.id));

            if(posture === 'apply') this._roomEngine.updateRoomObjectUserPosture(this._currentRoomId, status.id, postureType, parameter);
            else if(posture === 'stand') this._roomEngine.updateRoomObjectUserPosture(this._currentRoomId, status.id, RoomObjectVariable.STD, '');

            if(posture === 'apply' && postureType === 'mv') this._walkingUnitIds.add(status.id);
            else if(posture !== 'keep') this._walkingUnitIds.delete(status.id);
        }

        this.updateGuideMarker();
    }

    private trackRoomUserWalkStatus(status: RoomUnitStatusMessage): void
    {
        if(!status) return;

        if(status.didMove)
        {
            this._activeRoomUserWalks.set(status.id, {
                startedAt: Date.now(),
                targetX: status.targetX,
                targetY: status.targetY,
                targetZ: status.targetZ,
                duration: RoomMessageHandler.ROOM_USER_WALK_DURATION
            });

            return;
        }

        const activeWalk = this._activeRoomUserWalks.get(status.id);

        if(activeWalk)
        {
            const walkExpiresAt = (activeWalk.startedAt + activeWalk.duration + RoomMessageHandler.WIRED_MOVEMENT_STATUS_GRACE);
            const reachedTrackedTarget = ((status.x === activeWalk.targetX)
                && (status.y === activeWalk.targetY)
                && (Math.abs(status.z - activeWalk.targetZ) <= RoomMessageHandler.WIRED_MOVEMENT_Z_EPSILON));

            if(reachedTrackedTarget && (Date.now() < walkExpiresAt)) return;
        }

        this._activeRoomUserWalks.delete(status.id);
    }

    private getActiveRoomUserWalk(id: number): { startedAt: number, targetX: number, targetY: number, targetZ: number, duration: number } | null
    {
        const activeWalk = this._activeRoomUserWalks.get(id);

        if(!activeWalk) return null;

        const walkExpiresAt = (activeWalk.startedAt + activeWalk.duration + RoomMessageHandler.WIRED_MOVEMENT_STATUS_GRACE);

        if(Date.now() >= walkExpiresAt)
        {
            this._activeRoomUserWalks.delete(id);

            return null;
        }

        return activeWalk;
    }

    private onRoomUnitChatEvent(event: RoomUnitChatEvent): void
    {
        if(!event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        this._roomEngine.updateRoomObjectUserGesture(this._currentRoomId, parser.roomIndex, parser.gesture);
        this._roomEngine.updateRoomObjectUserAction(this._currentRoomId, parser.roomIndex, RoomObjectVariable.FIGURE_TALK, (parser.message.length / 10));
    }

    private onRoomUnitTypingEvent(event: RoomUnitTypingEvent): void
    {
        if(!(event instanceof RoomUnitTypingEvent) || !event.connection || !this._roomEngine) return;

        this._roomEngine.updateRoomObjectUserAction(this._currentRoomId, event.getParser().unitId, RoomObjectVariable.FIGURE_IS_TYPING, event.getParser().isTyping ? 1 : 0);
    }

    private onPetFigureUpdateEvent(event: PetFigureUpdateEvent): void
    {
        if(!(event instanceof PetFigureUpdateEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser || !parser.figureData) return;

        this._roomEngine.updateRoomObjectUserFigure(this._currentRoomId, parser.roomIndex, parser.figureData.figuredata, '', '', parser.isRiding);
    }

    private onPetExperienceEvent(event: PetExperienceEvent): void
    {
        const roomEngine = this._roomEngine;

        if(!roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        roomEngine.updateRoomObjectUserAction(this._currentRoomId, parser.roomIndex, RoomObjectVariable.FIGURE_GAINED_EXPERIENCE, parser.gainedExperience);
    }

    private onYouArePlayingGameEvent(event: YouArePlayingGameEvent): void
    {
        const roomEngine = this._roomEngine;

        if(!roomEngine) return;

        if(!event) return;

        const parser = event.getParser();

        if(!parser) return;

        roomEngine.setRoomEngineGameMode(this._currentRoomId, parser.isPlaying);
    }

    // AIR onConfigurationItemStates forwards the room flags to the room engine and the camera flag to the room session.
    private onConfigurationItemStatesEvent(event: ConfigurationItemStatesEvent): void
    {
        if(!event || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        this._roomEngine.setHanditemControlBlocked(this._currentRoomId, parser.isHanditemControlBlocked);
        this._roomEngine.setChooserDisabled(this._currentRoomId, parser.chooserDisabled);
        this._roomEngine.setFreeFurniMovementsMode(this._currentRoomId, parser.freeFurniMovementsEnabled);
        this._roomEngine.setInvisibleFurni(this._currentRoomId, parser.invisibleFurni);
        this._roomEngine.setCameraDisabled(this._currentRoomId, parser.cameraDisabled);
    }

    private addRoomObjectFurnitureFloor(roomId: number, data: FurnitureFloorDataParser): void
    {
        if(!data || !this._roomEngine) return;

        const location = new Vector3d(data.x, data.y, data.z);
        const direction = new Vector3d(data.direction);

        if(data.spriteName && data.data)
        {
            this._roomEngine.addFurnitureFloorByTypeName(roomId, data.itemId, data.spriteName, location, direction, data.state, data.data, data.extra, data.expires, data.usagePolicy, data.userId, data.username, true, true, data.stackHeight, data.allowStack, data.allowSit, data.allowLay, data.allowWalk, data.dimensionsX, data.dimensionsY, data.teleportTargetId);
        }
        else
        {
            this._roomEngine.addFurnitureFloor(roomId, data.itemId, data.spriteId, location, direction, data.state, data.data, data.extra, data.expires, data.usagePolicy, data.userId, data.username, true, true, data.stackHeight, data.allowStack, data.allowSit, data.allowLay, data.allowWalk, data.dimensionsX, data.dimensionsY, data.teleportTargetId);
        }
    }

    private addRoomObjectFurnitureWall(roomId: number, data: FurnitureWallDataParser): void
    {
        if(!data || !this._roomEngine) return;

        const wallGeometry = this._roomEngine.getLegacyWallGeometry(roomId);

        if(!wallGeometry) return;

        let location: IVector3D | null = null;

        if(!data.isOldFormat)
        {
            location = wallGeometry.getLocation(data.width, data.height, data.localX, data.localY, data.direction);
        }
        else
        {
            //location = wallGeometry.getLocationOldFormat(data.y, data.z, data.direction);
        }

        const direction = new Vector3d(wallGeometry.getDirection(data.direction));

        this._roomEngine.addFurnitureWall(roomId, data.itemId, data.spriteId, location, direction, data.state, data.stuffData, data.secondsToExpiration, data.usagePolicy, data.userId, data.username, true, data.allowStack, data.allowSit, data.allowLay, data.allowWalk, data.dimensionsX, data.dimensionsY, data.teleportTargetId);
    }

    private onIgnoreResultEvent(event: IgnoreResultEvent): void
    {
        const roomEngine = this._roomEngine;

        if(!roomEngine) return;

        if(!event) return;

        const parser = event.getParser();

        if(!parser) return;

        const roomSession = GetRoomSessionManager().getSession(this._currentRoomId);

        if(!roomSession) return;

        const userData = roomSession.userDataManager.getUserData(parser.userId);

        if(!userData) return;

        switch(parser.result)
        {
            case 1:
            case 2:
                roomEngine.updateRoomObjectUserAction(this._currentRoomId, userData.roomIndex, RoomObjectVariable.FIGURE_IS_MUTED, 1);
                return;
            case 3:
                roomEngine.updateRoomObjectUserAction(this._currentRoomId, userData.roomIndex, RoomObjectVariable.FIGURE_IS_MUTED, 0);
                return;
        }
    }

    // Blocking or unblocking someone updates the users already in the room.
    private onBlockedUsersUpdated = (): void =>
    {
        if(!this._roomEngine || !this._currentRoomId) return;

        const roomSession = GetRoomSessionManager().getSession(this._currentRoomId);

        if(!roomSession) return;

        for(const userData of roomSession.userDataManager.getRoomUserListSnapshot())
        {
            if(!userData || userData.webID <= 0 || userData.type !== RoomObjectType.USER) continue;

            this._roomEngine.updateRoomObjectUserAction(this._currentRoomId, userData.roomIndex, RoomObjectVariable.FIGURE_IS_BLOCKED, (GetSessionDataManager().isBlocked(userData.webID) ? 1 : 0));
        }
    };

    private onGuideSessionStartedMessageEvent(event: GuideSessionStartedMessageEvent): void
    {
        const parser = event.getParser();

        this._guideId = parser.guideUserId;
        this._requesterId = parser.requesterUserId;

        this.updateGuideMarker();
    }

    private onGuideSessionEndedMessageEvent(event: GuideSessionEndedMessageEvent): void
    {
        this.removeGuideMarker();
    }

    private onGuideSessionErrorMessageEvent(event: GuideSessionErrorMessageEvent): void
    {
        this.removeGuideMarker();
    }

    private updateGuideMarker(): void
    {
        const userId = GetSessionDataManager().userId;

        this.setUserGuideStatus(this._guideId, ((this._requesterId === userId) ? AvatarGuideStatus.GUIDE : AvatarGuideStatus.NONE));
        this.setUserGuideStatus(this._requesterId, ((this._guideId === userId) ? AvatarGuideStatus.REQUESTER : AvatarGuideStatus.NONE));
    }

    private removeGuideMarker(): void
    {
        this.setUserGuideStatus(this._guideId, AvatarGuideStatus.NONE);
        this.setUserGuideStatus(this._requesterId, AvatarGuideStatus.NONE);

        this._guideId = -1;
        this._requesterId = -1;
    }

    private setUserGuideStatus(userId: number, status: number): void
    {
        const roomEngine = this._roomEngine;

        if(!roomEngine) return;

        const roomSession = GetRoomSessionManager().getSession(this._currentRoomId);

        if(!roomSession) return;

        const userData = roomSession.userDataManager.getDataByType(userId, RoomObjectType.USER);

        if(!userData) return;

        roomEngine.updateRoomObjectUserAction(this._currentRoomId, userData.roomIndex, RoomObjectVariable.FIGURE_GUIDE_STATUS, status);
    }

    public get currentRoomId(): number
    {
        return this._currentRoomId;
    }

    // Negative ids are wall items, the others floor items.
    private static wiredFurniCategory(id: number): number
    {
        return (id < 0) ? RoomObjectCategory.WALL : RoomObjectCategory.FLOOR;
    }

    private onWiredFurniTransparencyEvent(event: WiredFurniTransparencyEvent): void
    {
        if(!(event instanceof WiredFurniTransparencyEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser || !parser.ids.length) return;

        const message = new ObjectFurnitureTransparencyUpdateMessage(parser.transparency, parser.allowClickThrough, parser.easingMode);

        for(const id of parser.ids) this.applyWiredEffect(RoomMessageHandler.wiredFurniCategory(id), Math.abs(id), 'transparency', message);
    }

    private onWiredUserTransparencyEvent(event: WiredUserTransparencyEvent): void
    {
        if(!(event instanceof WiredUserTransparencyEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser || !parser.roomIndices.length) return;

        const message = new ObjectFurnitureTransparencyUpdateMessage(parser.transparency, parser.allowClickThrough, parser.easingMode);

        for(const id of parser.roomIndices) this.applyWiredEffect(RoomObjectCategory.UNIT, id, 'transparency', message);
    }

    private onWiredFurniHighlightEvent(event: WiredFurniHighlightEvent): void
    {
        if(!(event instanceof WiredFurniHighlightEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser || !parser.furniIds.length) return;

        const message = new ObjectFurnitureHighlightUpdateMessage(parser.highlightType, parser.strength, parser.color, parser.animationMode, parser.easingMode);

        for(const id of parser.furniIds) this.applyWiredEffect(RoomMessageHandler.wiredFurniCategory(id), Math.abs(id), 'highlight', message);
    }

    private onWiredUserHighlightEvent(event: WiredUserHighlightEvent): void
    {
        if(!(event instanceof WiredUserHighlightEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser || !parser.roomIndices.length) return;

        const message = new ObjectFurnitureHighlightUpdateMessage(parser.highlightType, parser.strength, parser.color, parser.animationMode, parser.easingMode);

        for(const id of parser.roomIndices) this.applyWiredEffect(RoomObjectCategory.UNIT, id, 'highlight', message);
    }

    // The state the room already shows, sent on entry and applied without easing.
    private onWiredFurniVisualizationStateEvent(event: WiredFurniVisualizationStateEvent): void
    {
        if(!(event instanceof WiredFurniVisualizationStateEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        for(const state of parser.transparencies)
        {
            this.applyWiredEffect(RoomMessageHandler.wiredFurniCategory(state.id), Math.abs(state.id), 'transparency',
                new ObjectFurnitureTransparencyUpdateMessage(state.transparency, state.allowClickThrough, state.easingMode, true));
        }

        for(const state of parser.highlights)
        {
            this.applyWiredEffect(RoomMessageHandler.wiredFurniCategory(state.id), Math.abs(state.id), 'highlight',
                new ObjectFurnitureHighlightUpdateMessage(state.highlightType, state.strength, state.color, state.animationMode, state.easingMode, true));
        }
    }

    private onWiredUserVisualizationStateEvent(event: WiredUserVisualizationStateEvent): void
    {
        if(!(event instanceof WiredUserVisualizationStateEvent) || !event.connection || !this._roomEngine) return;

        const parser = event.getParser();

        if(!parser) return;

        for(const state of parser.transparencies)
        {
            this.applyWiredEffect(RoomObjectCategory.UNIT, state.id, 'transparency',
                new ObjectFurnitureTransparencyUpdateMessage(state.transparency, state.allowClickThrough, state.easingMode, true));
        }

        for(const state of parser.highlights)
        {
            this.applyWiredEffect(RoomObjectCategory.UNIT, state.id, 'highlight',
                new ObjectFurnitureHighlightUpdateMessage(state.highlightType, state.strength, state.color, state.animationMode, state.easingMode, true));
        }
    }

    // An object that is not in the room yet keeps the last effect of each kind until it is added.
    private applyWiredEffect(category: number, objectId: number, kind: string, message: RoomObjectUpdateMessage): void
    {
        const roomEngine = this._roomEngine;

        if(!roomEngine) return;

        const object = roomEngine.getRoomObject(this._currentRoomId, objectId, category);
        const key = `${category}:${objectId}`;

        if(object)
        {
            const pending = this._pendingWiredEffects.get(key);

            if(pending)
            {
                pending.delete(kind);

                if(!pending.size) this._pendingWiredEffects.delete(key);
            }

            object.processUpdateMessage(message);

            return;
        }

        let pending = this._pendingWiredEffects.get(key);

        if(!pending)
        {
            pending = new Map<string, RoomObjectUpdateMessage>();
            this._pendingWiredEffects.set(key, pending);
        }

        pending.set(kind, message);
    }

    private onWiredEffectObjectAdded = (event: RoomEngineObjectEvent): void =>
    {
        if(!event || (event.type !== RoomEngineObjectEvent.ADDED) || !this._roomEngine) return;

        if(event.roomId !== this._currentRoomId) return;

        const key = `${event.category}:${event.objectId}`;
        const pending = this._pendingWiredEffects.get(key);

        if(!pending) return;

        const object = this._roomEngine.getRoomObject(this._currentRoomId, event.objectId, event.category);

        if(!object) return;

        this._pendingWiredEffects.delete(key);

        for(const message of pending.values()) object.processUpdateMessage(message);
    };
}
