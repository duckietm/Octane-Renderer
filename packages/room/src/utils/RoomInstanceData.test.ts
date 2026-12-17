import { describe, expect, it } from 'vitest';
import { FurnitureStackingHeightMap } from './FurnitureStackingHeightMap';
import { RoomInstanceData } from './RoomInstanceData';

describe('RoomInstanceData', () =>
{
    it('keeps a tile map only while it has a height map', () =>
    {
        const data = new RoomInstanceData(1);

        data.setFurnitureStackingHeightMap(new FurnitureStackingHeightMap(3, 3));

        expect(data.tileObjectMap).not.toBeNull();

        data.setFurnitureStackingHeightMap(null);

        // Not the map it just disposed.
        expect(data.tileObjectMap).toBeNull();
        expect(data.furnitureStackingHeightMap).toBeNull();
    });

    it('lets go of its camera and wall geometry when disposed', () =>
    {
        const data = new RoomInstanceData(1);

        data.dispose();

        expect(data.roomCamera).toBeNull();
        expect(data.legacyGeometry).toBeNull();
    });
});
