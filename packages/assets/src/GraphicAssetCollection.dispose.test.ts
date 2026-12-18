import { Texture } from 'pixi.js';
import { describe, expect, it, vi } from 'vitest';
import { GraphicAssetCollection } from './GraphicAssetCollection';

const collection = () => new GraphicAssetCollection({ name: 'chair' }, null);

// disposeAsset looked textures up under the collection-prefixed name only, so neither a texture added at runtime
// nor a palette recolour was ever let go.
describe('GraphicAssetCollection.disposeAsset', () =>
{
    it('drops a runtime texture from the map but leaves destroying it to its owner', () =>
    {
        const assets = collection();
        const texture = new Texture();
        const destroy = vi.spyOn(texture, 'destroy');

        assets.addAsset('badge', texture, false);
        expect(assets.textures.get('badge')).toBe(texture);

        assets.disposeAsset('badge');

        expect(assets.getAsset('badge')).toBeNull();
        expect(assets.textures.has('badge')).toBe(false);
        expect(destroy).not.toHaveBeenCalled();
    });

    it('lets the same name be added again with a new texture after it was disposed', () =>
    {
        const assets = collection();
        const first = new Texture();
        const second = new Texture();

        assets.addAsset('bb_0', first, true);
        assets.disposeAsset('bb_0');
        assets.addAsset('bb_0', second, true);

        expect(assets.getAsset('bb_0')?.texture).toBe(second);
        expect(assets.textures.get('bb_0')).toBe(second);
    });

    it('destroys a palette recolour it made itself', () =>
    {
        const assets = collection();
        const base = new Texture();
        const recoloured = new Texture();
        const destroy = vi.spyOn(recoloured, 'destroy');

        assets.addAsset('pet_head', base, false);
        (assets.getAsset('pet_head') as any)._usesPalette = true;
        (assets as any)._palettes.set('1', { applyPalette: () => recoloured });

        const asset = assets.getAssetWithPalette('pet_head', '1');

        expect(asset?.texture).toBe(recoloured);

        assets.disposeAsset('pet_head@1');

        expect(destroy).toHaveBeenCalledWith(true);
    });

    it('replaces a runtime asset added again with override, with its new place and flips', () =>
    {
        const assets = collection();
        const first = new Texture();
        const second = new Texture();

        assets.addAsset('brand_0', first, true, 0, 0, false, false);
        expect(assets.addAsset('brand_0', second, true, -10, 0, true, false)).toBe(true);

        const asset = assets.getAsset('brand_0');

        expect(asset).not.toBeNull();
        if(!asset) return;

        expect(asset.texture).toBe(second);
        expect(asset.flipH).toBe(true);
        expect(asset.x).toBe(-10);
    });

    it('keeps a runtime asset added again without override', () =>
    {
        const assets = collection();
        const first = new Texture();

        assets.addAsset('brand_0', first, false);

        expect(assets.addAsset('brand_0', new Texture(), false)).toBe(false);
        expect(assets.getAsset('brand_0')?.texture).toBe(first);
        expect(assets.textures.get('brand_0')).toBe(first);
    });
});
