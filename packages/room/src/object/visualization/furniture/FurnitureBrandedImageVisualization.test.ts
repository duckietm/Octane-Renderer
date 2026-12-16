import { Texture } from 'pixi.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FurnitureBBVisualization } from './FurnitureBBVisualization';
import { FurnitureBrandedImageVisualization } from './FurnitureBrandedImageVisualization';
import { FurnitureVisualization } from './FurnitureVisualization';

type Added = { name: string; flipH: boolean };

// One collection for the furni type, as RoomManager hands every furni of a type the same one.
const collection = () =>
{
    const assets = new Map<string, Added>();

    return {
        assets,
        addAsset: vi.fn((name: string, _texture: Texture, _override: boolean, _x: number, _y: number, flipH: boolean) =>
        {
            assets.set(name, { name, flipH });

            return true;
        }),
        disposeAsset: vi.fn((name: string) => assets.delete(name))
    };
};

const billboard = (asset: ReturnType<typeof collection>, instance: number) =>
{
    const visualization = Object.create(FurnitureBrandedImageVisualization.prototype);

    Object.assign(visualization, { _imageUrl: 'https://img/ad.png', _brandedInstance: instance, _brandedAssetName: null });
    Object.defineProperty(visualization, 'asset', { get: () => asset });

    return visualization;
};

afterEach(() => vi.restoreAllMocks());

describe('FurnitureBrandedImageVisualization image asset', () =>
{
    it('keeps the flip of two billboards with the same image apart, and removes it with the furni', () =>
    {
        const asset = collection();
        const texture = { width: 10, height: 10 } as Texture;
        const first = billboard(asset, 1);
        const second = billboard(asset, 2);

        first.addBackgroundAsset(texture, 0, 0);
        second.addBackgroundAsset(texture, 1, 0);

        expect(asset.assets.get(first.getBrandedAssetName(0))?.flipH).toBe(false);
        expect(asset.assets.get(second.getBrandedAssetName(0))?.flipH).toBe(true);

        vi.spyOn(FurnitureVisualization.prototype, 'dispose').mockImplementation(() => undefined);
        first.dispose();

        expect(asset.assets.has(first.getBrandedAssetName(0))).toBe(false);
        expect(asset.assets.has(second.getBrandedAssetName(0))).toBe(true);
    });
});

describe('FurnitureBBVisualization offsets', () =>
{
    const visualization = () =>
    {
        const billboardVisualization = Object.create(FurnitureBBVisualization.prototype);

        Object.assign(billboardVisualization, { _offsetX: 10, _offsetY: 4, _offsetZ: 2, _direction: 2 });
        billboardVisualization.getLayerTag = (_scale: number, _direction: number, layerId: number) => (layerId === 1 ? 'branded_image' : '');

        return billboardVisualization;
    };

    it('moves only the image, once, scaled with the zoom', () =>
    {
        const base = FurnitureVisualization.prototype as unknown as Record<'getLayerXOffset' | 'getLayerZOffset', () => number>;

        vi.spyOn(base, 'getLayerXOffset').mockReturnValue(0);
        vi.spyOn(base, 'getLayerZOffset').mockReturnValue(0);
        const bb = visualization();

        expect(bb.getLayerXOffset(64, 2, 1)).toBe(10);
        expect(bb.getLayerXOffset(32, 2, 1)).toBe(5);
        expect(bb.getLayerXOffset(64, 2, 0)).toBe(0);
        expect(bb.getLayerZOffset(64, 2, 1)).toBe(2);
        expect(bb.getLayerZOffset(64, 2, 0)).toBe(0);
    });
});
