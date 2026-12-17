import { TextureUtils } from '@octane/utils';
import { Texture, Ticker } from 'pixi.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FurnitureIsometricBBVisualization } from './FurnitureIsometricBBVisualization';

// Every zoom or state change skewed the image into a new render texture and the old one was never destroyed; two
// billboards of the same type and image facing other ways also overwrote each other's skewed copy.
const billboard = () =>
{
    const visualization = Object.create(FurnitureIsometricBBVisualization.prototype);
    const asset = { addAsset: vi.fn(() => true), disposeAsset: vi.fn() };

    Object.assign(visualization, {
        _imageUrl: 'https://img/brand.png', _needsTransform: true, _transformedTexture: null,
        _transformedAssetName: null, _instance: 3, _direction: 2, _sprites: []
    });
    Object.defineProperty(visualization, 'asset', { get: () => asset });
    Object.defineProperty(visualization, 'direction', { get: () => 2 });

    return { visualization, asset };
};

const rendered: { destroy: ReturnType<typeof vi.fn>; destroyed: boolean }[] = [];

const graphic = { width: 64, height: 64, flipH: false, flipV: false } as never;

afterEach(() =>
{
    vi.restoreAllMocks();
    rendered.length = 0;
});

describe('FurnitureIsometricBBVisualization skewed image', () =>
{
    const mockRender = () => vi.spyOn(TextureUtils, 'createAndWriteRenderTexture').mockImplementation((() =>
    {
        const texture = { destroyed: false, destroy: vi.fn(function(this: { destroyed: boolean })
        {
            this.destroyed = true;
        }) };

        rendered.push(texture);

        return texture;
    }) as never);

    it('destroys the previous skewed copy when it makes a new one, under a name of its own', () =>
    {
        mockRender();
        const { visualization, asset } = billboard();
        const image = new Texture();

        visualization.generateTransformedImage(image, graphic);
        visualization.generateTransformedImage(image, graphic);

        expect(rendered).toHaveLength(2);
        expect(rendered[0].destroy).toHaveBeenCalledWith(true);
        expect(rendered[1].destroy).not.toHaveBeenCalled();
        expect((asset.addAsset.mock.calls[0] as unknown[])[0]).toBe('https://img/brand.png_iso3_0');
        expect(asset.disposeAsset).toHaveBeenCalledWith('https://img/brand.png_iso3_0');
    });

    it('destroys its last copy a frame after the furni goes', () =>
    {
        mockRender();
        const frames: (() => void)[] = [];
        vi.spyOn(Ticker.shared, 'addOnce').mockImplementation(((fn: () => void) => frames.push(fn)) as never);
        const { visualization, asset } = billboard();

        visualization.generateTransformedImage(new Texture(), graphic);
        visualization.dispose();

        expect(asset.disposeAsset).toHaveBeenCalledWith('https://img/brand.png_iso3_0');
        expect(rendered[0].destroy).not.toHaveBeenCalled();
        for(const frame of frames) frame();
        expect(rendered[0].destroy).toHaveBeenCalledWith(true);
    });
});
