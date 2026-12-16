import { RoomId } from '@octane/utils';
import { describe, expect, it, vi } from 'vitest';
import { RoomEngine } from './RoomEngine';
import { RoomManager } from './RoomManager';

vi.mock('./GetRoomEngine', () => ({ GetRoomEngine: () => null }));
vi.mock('./GetRoomManager', () => ({ GetRoomManager: () => null }));
vi.mock('./GetRoomMessageHandler', () => ({ GetRoomMessageHandler: () => ({ dispose: vi.fn() }) }));

const engineWith = (cancelPendingSends: () => void) =>
{
    const engine = Object.create(RoomEngine.prototype) as RoomEngine;

    Object.assign(engine, {
        _roomManager: new RoomManager(),
        _roomObjectEventHandler: { cancelPendingSends },
        _roomInstanceDatas: new Map(), _roomDatas: new Map(), _staleTileObjectMaps: new Set(), _areaHideHoleCounts: new Map(),
        _badgeListenerObjects: new Map(), _badgeImageReadyCallback: null
    });

    return engine;
};

describe('removing a room instance', () =>
{
    it('keeps the pending walk and look change of the real room when a shop or inventory preview closes', () =>
    {
        const cancelPendingSends = vi.fn();

        engineWith(cancelPendingSends).removeRoomInstance(RoomId.makeRoomPreviewerId(3));

        expect(cancelPendingSends).not.toHaveBeenCalled();
    });

    it('drops them when a real room is removed', () =>
    {
        const cancelPendingSends = vi.fn();

        engineWith(cancelPendingSends).removeRoomInstance(5);

        expect(cancelPendingSends).toHaveBeenCalledTimes(1);
    });
});
