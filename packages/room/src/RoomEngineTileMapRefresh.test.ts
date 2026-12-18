import { describe, expect, it, vi } from 'vitest';
import { RoomEngine } from './RoomEngine';
import { RoomObjectUpdateMessage } from './messages';
import { TileObjectMap } from './utils/TileObjectMap';

vi.mock('./GetRoomMessageHandler', () => ({
    GetRoomMessageHandler: () => ({})
}));

vi.mock('./GetRoomEngine', () => ({
    GetRoomEngine: () => null
}));

/**
 * Wired moves many furni per firing, each with its own floor update. The tile object map (the stack helper's view of
 * which furni stands where) must follow them without being rebuilt for every single one.
 */

const ROOM = 7;

const furni = (id: number, x: number, y: number) =>
{
    const place = { x, y, z: 0 };
    const direction = { x: 0, y: 0, z: 0 };

    return {
        id,
        isReady: true,
        model: { getValue: () => 1, setValue: () => undefined },
        getLocation: () => place,
        getDirection: () => direction,
        processUpdateMessage: (message: unknown) =>
        {
            if(!(message instanceof RoomObjectUpdateMessage) || !message.location) return;

            place.x = message.location.x;
            place.y = message.location.y;
        }
    };
};

const engine = (objects: ReturnType<typeof furni>[]) =>
{
    const map = new TileObjectMap(20, 20);
    const roomEngine = Object.create(RoomEngine.prototype) as RoomEngine;
    const populate = vi.spyOn(map, 'populate');
    const instance = { tileObjectMap: map };

    Object.assign(roomEngine, {
        _staleTileObjectMaps: new Set<number>(),
        getRoomInstanceData: () => instance,
        getRoomObjectFloor: (_roomId: number, id: number) => objects.find(object => object.id === id),
        getRoomObjects: () => objects
    });

    map.populate(objects as never);
    populate.mockClear();

    return { roomEngine, map, populate };
};

describe('RoomEngine tile object map after moves', () =>
{
    it('rebuilds the map once, when it is read, however many furni moved', () =>
    {
        const objects = Array.from({ length: 50 }, (_, index) => furni(index + 1, index % 10, Math.floor(index / 10)));
        const { roomEngine, populate } = engine(objects);

        for(const object of objects) roomEngine.updateRoomObjectFloor(ROOM, object.id, { x: object.getLocation().x, y: object.getLocation().y + 10, z: 0 } as never, null, 0, null);

        expect(populate).not.toHaveBeenCalled();

        const map = roomEngine.getRoomTileObjectMap(ROOM);

        expect(populate).toHaveBeenCalledTimes(1);
        expect(map?.getObjectIntTile(0, 10)).toBe(objects[0]);
        expect(map).not.toBeNull();
        expect(map?.getObjectIntTile(0, 0)).toBeUndefined();

        roomEngine.getRoomTileObjectMap(ROOM);

        expect(populate).toHaveBeenCalledTimes(1);
    });

    it('leaves the map alone for an update that does not move the furni', () =>
    {
        const objects = [ furni(1, 2, 2) ];
        const { roomEngine, populate } = engine(objects);

        roomEngine.updateRoomObjectFloor(ROOM, 1, null, null, 1, null);
        roomEngine.getRoomTileObjectMap(ROOM);

        expect(populate).not.toHaveBeenCalled();
    });
});
