import { describe, expect, it } from 'vitest';
import { TileObjectMap } from './TileObjectMap';

const furni = (x: number, y: number, z = 0) => ({
    isReady: true,
    model: { getValue: () => 1 },
    getLocation: () => ({ x, y, z }),
    getDirection: () => ({ x: 0, y: 0, z: 0 })
}) as never;

describe('TileObjectMap', () =>
{
    it('keeps its rows when it is cleared, so furni added later are found', () =>
    {
        const map = new TileObjectMap(5, 5);
        const helper = furni(2, 3);

        map.populate([]);
        map.addRoomObject(helper);

        expect(map.getObjectIntTile(2, 3)).toBe(helper);
    });

    it('can still be cleared and filled once disposed', () =>
    {
        const map = new TileObjectMap(5, 5);

        map.addRoomObject(furni(1, 1));
        map.dispose();

        expect(() => map.clear()).not.toThrow();
        expect(() => map.populate([ furni(1, 1) ])).not.toThrow();
        expect(map.getObjectIntTile(1, 1)).toBeNull();
    });

    it('drops what it held when it is cleared', () =>
    {
        const map = new TileObjectMap(5, 5);

        map.addRoomObject(furni(1, 1));
        map.clear();

        expect(map.getObjectIntTile(1, 1)).toBeUndefined();
    });

    it('knows the tiles an object holds, and loses them when it is moved and the map refreshed', () =>
    {
        const map = new TileObjectMap(5, 5);
        const place = { x: 1, y: 1 };
        const helper = {
            isReady: true,
            model: { getValue: () => 1 },
            getLocation: () => ({ x: place.x, y: place.y, z: 0 }),
            getDirection: () => ({ x: 0, y: 0, z: 0 })
        } as never;

        map.addRoomObject(helper);
        expect(map.holdsObject(helper)).toBe(true);

        place.x = 3;
        expect(map.holdsObject(helper)).toBe(false);

        map.populate([helper]);
        expect(map.getObjectIntTile(1, 1)).toBeUndefined();
        expect(map.getObjectIntTile(3, 1)).toBe(helper);
    });

    it('covers a turned object along its other side', () =>
    {
        const map = new TileObjectMap(5, 5);
        const sizes: Record<string, number> = { furniture_size_x: 2, furniture_size_y: 1 };
        const sofa = {
            isReady: true,
            model: { getValue: (key: string) => sizes[key] ?? 1 },
            getLocation: () => ({ x: 0, y: 0, z: 0 }),
            getDirection: () => ({ x: 90, y: 0, z: 0 })
        } as never;

        map.addRoomObject(sofa);

        expect(map.getObjectIntTile(0, 1)).toBe(sofa);
        expect(map.getObjectIntTile(1, 0)).toBeUndefined();
    });
});
