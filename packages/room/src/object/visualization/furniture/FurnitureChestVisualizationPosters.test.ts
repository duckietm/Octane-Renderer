import { Assets, Texture } from 'pixi.js';
import { afterEach, describe, expect, it, vi } from 'vitest';

const engine = vi.hoisted(() => ({ getFurnitureWallIconUrl: vi.fn(), getFurnitureFloorIconUrl: vi.fn() }));

vi.mock('../../../GetRoomEngine', () => ({ GetRoomEngine: () => engine }));

import { FurnitureChestVisualization } from './FurnitureChestVisualization';

interface IChestIcons
{
    asset: unknown;
    _icons: { width: number; height: number }[];
    _iconAssetNames: string[];
    loadIcon(entry: string, index: number): Promise<void>;
}

const createChest = () =>
{
    const assets = new Map<string, { width: number; height: number; x: number; y: number }>();
    const chest = Object.create(FurnitureChestVisualization.prototype) as IChestIcons;

    Object.defineProperty(chest, 'asset', { value: {
        getAsset: (name: string) => assets.get(name) ?? null,
        addAsset: (name: string, texture: Texture, _override: boolean, x: number, y: number) => assets.set(name, { width: texture.width, height: texture.height, x, y })
    } });
    chest._icons = [ { width: 0, height: 0 }, { width: 0, height: 0 } ];
    chest._iconAssetNames = [];

    return chest;
};

describe('FurnitureChestVisualization wall items', () =>
{
    afterEach(() => vi.restoreAllMocks());

    it('asks for the picture of each poster and keeps them apart', async () =>
    {
        engine.getFurnitureWallIconUrl.mockImplementation((typeId: number, extra: string) => `wall_${ typeId }_${ extra }.png`);

        const load = vi.spyOn(Assets, 'load').mockResolvedValue(Texture.WHITE as never);
        const chest = createChest();

        await chest.loadIcon('true,4001,12', 0);
        await chest.loadIcon('true,4001,13', 1);

        expect(load.mock.calls.map(([ url ]) => url)).toEqual([ 'wall_4001_12.png', 'wall_4001_13.png' ]);
        expect(chest._iconAssetNames).toEqual([ 'chest_icon_w_4001_12', 'chest_icon_w_4001_13' ]);
        expect(engine.getFurnitureFloorIconUrl).not.toHaveBeenCalled();
        expect(chest._icons[0].width).toBe(Texture.WHITE.width);
    });
});
