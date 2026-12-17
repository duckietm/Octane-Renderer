import { IGraphicAsset, IGraphicAssetCollection } from '@octane/api';
import { Texture } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { PlaneMaskManager } from './PlaneMaskManager';

const createCollection = (): IGraphicAssetCollection =>
{
    const asset = { texture: Texture.EMPTY, flipH: false, flipV: false, offsetX: 0, offsetY: 0 } as unknown as IGraphicAsset;

    return { getAsset: (name: string) => (name ? asset : null) } as unknown as IGraphicAssetCollection;
};

describe('PlaneMaskManager', () =>
{
    it('keeps the first mask of a repeated id instead of looping forever', () =>
    {
        const manager = new PlaneMaskManager();

        manager.initialize({
            masks: [
                { id: 'window', visualizations: [ { size: 64, bitmaps: [ { assetName: 'window_64_first' } ] } ] },
                { id: 'window', visualizations: [ { size: 64, bitmaps: [ { assetName: 'window_64_second' } ] } ] },
                { id: 'door', visualizations: [ { size: 64, bitmaps: [ { assetName: 'door_64' } ] } ] }
            ]
        });
        manager.initializeAssetCollection(createCollection());

        const window = manager.getMask('window');
        const door = manager.getMask('door');

        expect(window).not.toBeNull();
        expect(door).not.toBeNull();
        if(!window || !door) return;

        expect(window.getAssetName(64)).toBe('window_64_first');
        expect(door.getAssetName(64)).toBe('door_64');

        manager.dispose();
    });
});
