import { AssetManager } from '@octane/assets';
import { Texture } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { AssetAliasCollection } from './AssetAliasCollection';

describe('AssetAliasCollection once disposed', () =>
{
    it('reads no collection and finds no asset', () =>
    {
        const assets = new AssetManager();
        const library = assets.createCollection({ name: 'hh_human_body' }, null);

        expect(library).not.toBeNull();
        if(!library) return;

        library.addAsset('h_std_hd_1_2_0', Texture.WHITE, false);

        const aliases = new AssetAliasCollection(null, assets);

        aliases.init();
        expect(aliases.getAsset('h_std_hd_1_2_0')).not.toBeNull();

        aliases.dispose();

        // Used to throw: init walked the collections of the dropped asset manager.
        expect(() => aliases.init()).not.toThrow();
        expect(aliases.getAsset('h_std_hd_1_2_0')).toBeNull();
    });
});
