import { GetEventDispatcher } from '@octane/events';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RoomEngine } from './RoomEngine';
import { RoomManager } from './RoomManager';

vi.mock('./GetRoomEngine', () => ({ GetRoomEngine: () => null }));
vi.mock('./GetRoomManager', () => ({ GetRoomManager: () => null }));
vi.mock('./GetRoomMessageHandler', () => ({ GetRoomMessageHandler: () => ({ dispose: vi.fn() }) }));

afterEach(() => GetEventDispatcher().removeAllListeners());

describe('RoomEngine dispose', () =>
{
    // A room waiting for its instance is in _roomDatas; once the instance exists, only _roomInstanceDatas holds it.
    it('removes an open room, not only rooms still waiting for their instance', () =>
    {
        const rooms = new RoomManager();
        const instanceData = { roomId: 5, dispose: vi.fn() };
        const engine = Object.create(RoomEngine.prototype) as RoomEngine;

        Object.assign(engine, {
            _roomManager: rooms,
            _roomInstanceDatas: new Map([ [ 5, instanceData ] ]), _roomDatas: new Map(), _staleTileObjectMaps: new Set(), _areaHideHoleCounts: new Map(),
            _badgeListenerObjects: new Map(), _badgeImageReadyCallback: null,
            _imageCallbacks: new Map(), _thumbnailCallbacks: new Map(), _thumbnailRequestIds: new Map(),
            clearRoomObjectImageCache: vi.fn()
        });

        rooms.createRoomInstance('5');

        engine.dispose();

        expect(rooms.getRoomInstance('5')).toBeFalsy();
        expect(instanceData.dispose).toHaveBeenCalledTimes(1);
    });
});
