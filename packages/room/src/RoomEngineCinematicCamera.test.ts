import { IVector3D, MouseEventType, RoomObjectCategory } from '@octane/api';
import { Point, Rectangle } from 'pixi.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomEngine } from './RoomEngine';
import { RoomObjectEventHandler } from './RoomObjectEventHandler';
import { cinematicFocusFromOffset, RoomInstanceData } from './utils';

vi.mock('./GetRoomMessageHandler', () => ({
    GetRoomMessageHandler: () => ({})
}));

vi.mock('./GetRoomEngine', () => ({
    GetRoomEngine: () => null
}));

const ROOM_ID = 9;

/** A canvas shaped like RoomSpriteCanvas: `width` / `height` are the viewport times the scale. */
class FakeCanvas
{
    public scale: number = 1;
    public isFlipped: boolean = false;
    public screenOffsetX: number;
    public screenOffsetY: number;

    constructor(private readonly _viewportWidth: number, private readonly _viewportHeight: number, offsetX: number, offsetY: number)
    {
        this.screenOffsetX = offsetX;
        this.screenOffsetY = offsetY;
    }

    public get width(): number
    {
        return (this._viewportWidth * this.scale);
    }

    public get height(): number
    {
        return (this._viewportHeight * this.scale);
    }

    public setScale(scale: number): void
    {
        this.scale = scale;
    }

    public setFlip(flag: boolean): void
    {
        this.isFlipped = flag;
    }

    public focus(): Point
    {
        return new Point(
            cinematicFocusFromOffset(this.screenOffsetX, this._viewportWidth, this.scale),
            cinematicFocusFromOffset(this.screenOffsetY, this._viewportHeight, this.scale));
    }
}

const createEngine = (canvas: FakeCanvas, objects: Map<string, { getLocation: () => IVector3D; visualization: { getBoundingRectangle: () => Rectangle } }> = new Map()) =>
{
    const instanceData = new RoomInstanceData(ROOM_ID);
    const engine = Object.create(RoomEngine.prototype) as RoomEngine;

    Object.assign(engine, {
        _roomInstanceDatas: new Map([[ ROOM_ID, instanceData ]]),
        _activeRoomId: ROOM_ID,
        _activeRoomIsDragged: false,
        _activeRoomWasDragged: false,
        _activeRoomDragX: 0,
        _activeRoomDragY: 0,
        _roomAllowsDragging: true,
        _roomSessionManager: { getSession: () => null },
        getRoomInstanceRenderingCanvas: () => canvas,
        getRoomInstanceGeometry: () => ({
            // A plain projection keeps the expected numbers readable: 10 pixels per tile, 5 per height step.
            getScreenPoint: (location: IVector3D) => new Point((location.x * 10), ((location.y * 10) - (location.z * 5)))
        }),
        getRoomObject: (_roomId: number, objectId: number, category: number) => objects.get(`${ category }:${ objectId }`) ?? null
    });

    return { engine, instanceData };
};

const tick = (engine: RoomEngine, milliseconds: number) =>
{
    vi.advanceTimersByTime(milliseconds);
    engine['updateRoomCameras'](performance.now());
};

describe('RoomEngine cinematic camera', () =>
{
    beforeEach(() =>
    {
        vi.useFakeTimers({ toFake: [ 'performance', 'Date', 'setTimeout', 'clearTimeout' ] });
    });

    afterEach(() =>
    {
        vi.useRealTimers();
    });

    it('needs the room and its canvas to take control', () =>
    {
        const { engine } = createEngine(new FakeCanvas(800, 600, 0, 0));

        expect(engine.setCinematicCameraControl(404, true)).toBe(false);
        expect(engine.moveCinematicCamera(ROOM_ID, 1, 1, 0, 100, 1)).toBe(false);
        expect(engine.setCinematicCameraControl(ROOM_ID, true)).toBe(true);
        expect(engine.isCinematicCameraControlled(ROOM_ID)).toBe(true);
    });

    it('zooms log-linearly around the centre of the view and ends on the target scale', () =>
    {
        const canvas = new FakeCanvas(800, 600, -37, 12);
        const { engine } = createEngine(canvas);
        const centre = canvas.focus();

        engine.setCinematicCameraControl(ROOM_ID, true);
        engine.zoomCinematicCamera(ROOM_ID, 4, 1000);

        tick(engine, 500);

        expect(canvas.scale).toBeCloseTo(2, 10);
        expect(canvas.focus().x).toBeCloseTo(centre.x, 0);
        expect(canvas.focus().y).toBeCloseTo(centre.y, 0);

        tick(engine, 500);

        expect(canvas.scale).toBe(4);
        expect(canvas.focus().x).toBeCloseTo(centre.x, 0);
    });

    it('moves the centre to the world position plus the middle of the target object', () =>
    {
        const canvas = new FakeCanvas(800, 600, 0, 0);
        const objects = new Map([[ `${ RoomObjectCategory.FLOOR }:3`, {
            getLocation: () => ({ x: 4, y: 6, z: 0 }) as IVector3D,
            visualization: { getBoundingRectangle: () => new Rectangle(-10, -40, 20, 40) }
        } ]]);
        const { engine } = createEngine(canvas, objects);
        const start = canvas.focus();

        engine.setCinematicCameraControl(ROOM_ID, true);
        expect(engine.moveCinematicCamera(ROOM_ID, 4, 6, 2, 1000, 1, RoomObjectCategory.FLOOR, 3)).toBe(true);

        tick(engine, 500);

        // Target: (40, 60 - 10) from the projection, then (0, -20) to the middle of the picture.
        expect(canvas.focus().x).toBeCloseTo((start.x + 40) / 2, 0);

        tick(engine, 500);

        expect(canvas.focus().x).toBeCloseTo(40, 0);
        expect(canvas.focus().y).toBeCloseTo(30, 0);
    });

    it('follows an object and lets it go when it leaves', () =>
    {
        const canvas = new FakeCanvas(800, 600, 0, 0);
        const objects = new Map([[ `${ RoomObjectCategory.UNIT }:1`, {
            getLocation: () => ({ x: 50, y: 0, z: 0 }) as IVector3D,
            visualization: { getBoundingRectangle: () => new Rectangle(0, 0, 0, 0) }
        } ]]);
        const { engine, instanceData } = createEngine(canvas, objects);

        engine.setCinematicCameraControl(ROOM_ID, true);
        engine.followCinematicObject(ROOM_ID, 1, RoomObjectCategory.UNIT);

        tick(engine, 0);
        for(let frame = 0; frame < 120; frame++) tick(engine, 50);

        expect(canvas.focus().x).toBeCloseTo(500, 0);

        objects.clear();
        tick(engine, 50);

        expect(instanceData.cinematicCamera?.followTarget).toBeNull();
    });

    it('stop zooms back to the view it took over and hands the canvas back to the normal camera', () =>
    {
        const canvas = new FakeCanvas(800, 600, -37, 12);
        const { engine, instanceData } = createEngine(canvas);

        engine.setCinematicCameraControl(ROOM_ID, true);
        engine.zoomCinematicCamera(ROOM_ID, 3, 0);
        engine.moveCinematicCamera(ROOM_ID, 20, 20, 0, 100, 1);
        engine.shakeCinematicCamera(ROOM_ID, 8, 5000);
        tick(engine, 200);

        expect(canvas.scale).toBe(3);
        expect(engine.stopCinematicCamera(ROOM_ID, 1000)).toBe(true);
        expect(engine.isCinematicCameraControlled(ROOM_ID)).toBe(false);

        tick(engine, 500);

        expect(canvas.scale).toBeCloseTo(Math.sqrt(3), 10);
        expect(instanceData.cinematicCamera).not.toBeNull();

        tick(engine, 500);

        expect(canvas.scale).toBe(1);
        expect(canvas.screenOffsetX).toBe(-37);
        expect(canvas.screenOffsetY).toBe(12);
        expect(instanceData.cinematicCamera).toBeNull();
        expect(engine.stopCinematicCamera(ROOM_ID, 0)).toBe(false);
    });

    it('stop without a duration and an immediate release both restore at once', () =>
    {
        const canvas = new FakeCanvas(800, 600, 15, -8);
        const { engine, instanceData } = createEngine(canvas);

        engine.setCinematicCameraControl(ROOM_ID, true);
        engine.zoomCinematicCamera(ROOM_ID, 2, 0);
        tick(engine, 16);
        engine.stopCinematicCamera(ROOM_ID);

        expect(canvas.scale).toBe(1);
        expect([ canvas.screenOffsetX, canvas.screenOffsetY ]).toEqual([ 15, -8 ]);
        expect(instanceData.cinematicCamera).toBeNull();

        engine.setCinematicCameraControl(ROOM_ID, true);
        engine.zoomCinematicCamera(ROOM_ID, 2, 0);
        tick(engine, 16);
        engine.setCinematicCameraControl(ROOM_ID, false);

        expect(canvas.scale).toBe(1);
        expect([ canvas.screenOffsetX, canvas.screenOffsetY ]).toEqual([ 15, -8 ]);
        expect(instanceData.cinematicCamera).toBeNull();
    });

    it('blocks the viewer zoom unless allowed, and an allowed zoom ends the camera zoom', () =>
    {
        const canvas = new FakeCanvas(800, 600, 0, 0);
        const { engine } = createEngine(canvas);

        engine.setCinematicCameraControl(ROOM_ID, true);
        engine.setRoomInstanceRenderingCanvasScale(ROOM_ID, 1, 2);

        expect(canvas.scale).toBe(1);

        engine.setCinematicUserZoomAllowed(ROOM_ID, true);
        engine.zoomCinematicCamera(ROOM_ID, 8, 1000);
        engine.setRoomInstanceRenderingCanvasScale(ROOM_ID, 1, 2);
        tick(engine, 500);

        expect(canvas.scale).toBe(2);
    });

    it('forgets the sway of the moment when the viewer zooms', () =>
    {
        const canvas = new FakeCanvas(800, 600, 0, 0);
        const { engine } = createEngine(canvas);
        const centre = canvas.focus();

        engine.setCinematicCameraControl(ROOM_ID, true);
        engine.setCinematicUserZoomAllowed(ROOM_ID, true);
        engine.swayCinematicCamera(ROOM_ID, 1);
        tick(engine, 700);

        expect(Math.abs(canvas.focus().x - centre.x)).toBeGreaterThan(10);

        engine.setRoomInstanceRenderingCanvasScale(ROOM_ID, 1, 1);
        engine.swayCinematicCamera(ROOM_ID, 0);
        tick(engine, 16);

        expect(canvas.focus().x).toBeCloseTo(centre.x, 0);
        expect(canvas.focus().y).toBeCloseTo(centre.y, 0);
    });

    it('moves only the drawing by the effect offset, without a controlled camera', () =>
    {
        const canvas = new FakeCanvas(800, 600, 40, 30);
        const { engine } = createEngine(canvas);
        const drawn: number[][] = [];

        Object.assign(engine, { _cinematicEffectOffset: { roomId: -1, x: 0, y: 0 } });

        const draw = () =>
        {
            engine['applyCinematicEffectOffset'](1);
            drawn.push([ canvas.screenOffsetX, canvas.screenOffsetY ]);
            engine['applyCinematicEffectOffset'](-1);
        };

        engine.setCinematicEffectOffset(ROOM_ID, 5.6, -3.2);
        draw();
        engine.setCinematicEffectOffset(ROOM_ID, 0, 0);
        draw();

        expect(drawn).toEqual([[ 46, 27 ], [ 40, 30 ]]);
        expect([ canvas.screenOffsetX, canvas.screenOffsetY ]).toEqual([ 40, 30 ]);
    });

    it('hands an object light to the canvas by instance ids, and ends it without its target', () =>
    {
        const canvas = Object.assign(new FakeCanvas(800, 600, 0, 0), { setObjectLight: vi.fn((light: unknown) => !!light) });
        const target = { instanceId: 31, getLocation: () => ({ x: 0, y: 0, z: 0 }) as IVector3D, visualization: { getBoundingRectangle: () => new Rectangle() } };
        const { engine } = createEngine(canvas, new Map([[ '10:5', target ]]));
        const light = { opacity: 0.5, radius: 90, innerRatio: 0, allObjects: true };

        Object.assign(engine, { getRoomObjects: (_roomId: number, category: number) => ((category === RoomObjectCategory.ROOM) ? [ { instanceId: 1 } ] : [ { instanceId: 2 } ]) });

        expect(engine.setRoomObjectLight(ROOM_ID, 5, 10, light)).toBe(true);
        expect(canvas.setObjectLight).toHaveBeenLastCalledWith({ ...light, targetInstanceId: 31, unlitInstanceIds: new Set([ 1, 2 ]) });
        expect(engine.setRoomObjectLight(ROOM_ID, 6, 10, light)).toBe(false);
        expect(canvas.setObjectLight).toHaveBeenLastCalledWith(null);
    });

    it('lets a flip through while controlled', () =>
    {
        const canvas = new FakeCanvas(800, 600, 0, 0);
        const { engine } = createEngine(canvas);

        engine.setCinematicCameraControl(ROOM_ID, true);
        engine.setRoomInstanceRenderingCanvasScale(ROOM_ID, 1, 1, null, null, true);

        expect(canvas.isFlipped).toBe(true);
    });

    it('blocks room dragging while it drives the canvas', () =>
    {
        const { engine } = createEngine(new FakeCanvas(800, 600, 0, 0));

        engine['startRoomDragging'](false, false, false);
        expect(engine['_activeRoomIsDragged']).toBe(true);

        engine.setCinematicCameraControl(ROOM_ID, true);
        expect(engine['_activeRoomIsDragged']).toBe(false);

        engine['startRoomDragging'](false, false, false);
        expect(engine['_activeRoomIsDragged']).toBe(false);
    });

    it('reports click-through and walking from the permissions while controlled', () =>
    {
        const { engine } = createEngine(new FakeCanvas(800, 600, 0, 0));

        expect([ engine.cinematicClickThroughUsers, engine.cinematicClickThroughFurni, engine.cinematicWalkBlocked ]).toEqual([ false, false, false ]);

        engine.setCinematicCameraControl(ROOM_ID, true);

        expect([ engine.cinematicClickThroughUsers, engine.cinematicClickThroughFurni, engine.cinematicWalkBlocked ]).toEqual([ true, true, true ]);

        engine.setCinematicCameraPermissions(ROOM_ID, { allowClickUsers: true, allowWalking: true });

        expect([ engine.cinematicClickThroughUsers, engine.cinematicClickThroughFurni, engine.cinematicWalkBlocked ]).toEqual([ false, true, false ]);
        expect(engine.getCinematicCameraPermissions(ROOM_ID)).toEqual({ allowWalking: true, allowUserZoom: false, allowClickUsers: true, allowClickFurni: false });

        engine.stopCinematicCamera(ROOM_ID, 1000);

        // Zooming back: the viewer may do anything again.
        expect([ engine.cinematicClickThroughUsers, engine.cinematicClickThroughFurni, engine.cinematicWalkBlocked ]).toEqual([ false, false, false ]);
        expect(engine.getCinematicCameraPermissions(ROOM_ID)).toBeNull();
    });
});

describe('RoomObjectEventHandler cinematic click-through', () =>
{
    const mouseEvent = vi.fn();

    const createHandler = (clickThroughUsers: boolean, clickThroughFurni: boolean) =>
    {
        const handler = Object.create(RoomObjectEventHandler.prototype) as RoomObjectEventHandler;

        Object.assign(handler, {
            _eventIds: new Map(),
            _roomEngine: {
                avatarClickThrough: false,
                cinematicClickThroughUsers: clickThroughUsers,
                cinematicClickThroughFurni: clickThroughFurni,
                activeRoomId: 1,
                isPlayingGame: () => false,
                getSelectedRoomObjectData: () => null,
                getRoomObjectCategoryForType: (type: string) => ((type === 'chair') ? RoomObjectCategory.FLOOR : ((type === 'poster') ? RoomObjectCategory.WALL : RoomObjectCategory.UNIT))
            }
        });

        return handler;
    };

    const send = (handler: RoomObjectEventHandler, objectType: string, type: string = MouseEventType.MOUSE_CLICK) =>
        handler.processRoomCanvasMouseEvent(
            { type, eventId: `${ objectType }-${ type }`, altKey: false, ctrlKey: false, shiftKey: false } as never,
            { id: 7, type: objectType, mouseHandler: { mouseEvent } } as never,
            {} as never);

    beforeEach(() => mouseEvent.mockClear());

    it('keeps the events from units and furni that may not be clicked', () =>
    {
        const handler = createHandler(true, true);

        send(handler, 'user');
        send(handler, 'chair', MouseEventType.MOUSE_DOWN);
        send(handler, 'poster');

        expect(mouseEvent).not.toHaveBeenCalled();
    });

    it('still hands a roll out over, so a hover ends', () =>
    {
        send(createHandler(true, true), 'chair', MouseEventType.ROLL_OUT);

        expect(mouseEvent).toHaveBeenCalledTimes(1);
    });

    it('hands the events over when clicking is allowed', () =>
    {
        const handler = createHandler(false, true);

        send(handler, 'user');
        send(handler, 'chair');

        expect(mouseEvent).toHaveBeenCalledTimes(1);
    });
});
