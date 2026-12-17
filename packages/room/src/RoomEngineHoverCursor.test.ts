import { RoomObjectCategory } from '@octane/api';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RoomEngine } from './RoomEngine';
import { RoomInstanceData } from './utils';
import { RoomManager } from './RoomManager';

vi.mock('./GetRoomEngine', () => ({ GetRoomEngine: () => null }));
vi.mock('./GetRoomManager', () => ({ GetRoomManager: () => null }));
vi.mock('./GetRoomMessageHandler', () => ({ GetRoomMessageHandler: () => ({ dispose: vi.fn() }) }));

const ROOM_ID = 5;

const hoveredEngine = () =>
{
    const engine = Object.create(RoomEngine.prototype) as RoomEngine;
    const data = new RoomInstanceData(ROOM_ID);

    data.addButtonMouseCursorOwner(RoomObjectCategory.UNIT + '_' + 3);

    Object.assign(engine, {
        _activeRoomId: ROOM_ID,
        _mouseCursorUpdate: false,
        _roomManager: new RoomManager(),
        _roomObjectEventHandler: { cancelPendingSends: vi.fn() },
        _roomInstanceDatas: new Map([ [ ROOM_ID, data ] ]), _roomDatas: new Map(), _staleTileObjectMaps: new Set(), _areaHideHoleCounts: new Map(),
        _badgeListenerObjects: new Map(), _badgeImageReadyCallback: null
    });

    return engine;
};

const pointer = (engine: RoomEngine) =>
{
    (engine as unknown as { setPointer: () => void }).setPointer();

    return document.body.style.cursor;
};

afterEach(() =>
{
    document.body.style.cursor = '';
});

// The cursor stayed a hand after the hovered avatar left the room, or after the room itself was closed.
describe('the hand cursor of a hovered avatar', () =>
{
    it('goes when the avatar leaves', () =>
    {
        const engine = hoveredEngine();

        expect(pointer(engine)).toBe('pointer');

        engine.removeRoomObjectUser(ROOM_ID, 3);

        expect((engine as unknown as { _mouseCursorUpdate: boolean })._mouseCursorUpdate).toBe(true);
        expect(pointer(engine)).toBe('auto');
    });

    it('goes when the room is closed, without bringing its data back', () =>
    {
        const engine = hoveredEngine();

        engine.removeRoomInstance(ROOM_ID);

        expect((engine as unknown as { _mouseCursorUpdate: boolean })._mouseCursorUpdate).toBe(true);
        expect(pointer(engine)).toBe('auto');
        expect((engine as unknown as { _roomInstanceDatas: Map<number, unknown> })._roomInstanceDatas.has(ROOM_ID)).toBe(false);
    });
});
