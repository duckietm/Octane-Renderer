import { describe, expect, it, vi } from 'vitest';
import { EffectAssetDownloadLibrary } from './EffectAssetDownloadLibrary';
import { EffectAssetDownloadManager } from './EffectAssetDownloadManager';

const failingAssets = () => ({ getCollection: () => null, downloadAsset: vi.fn(async () => false) });

describe('a failed effect library', () =>
{
    it('is no longer stuck loading: it may be tried again once its wait is over', async () =>
    {
        let now = 0;
        const assets = failingAssets();
        const library = new EffectAssetDownloadLibrary('fx_missing', '1', '/%libname%.nitro', assets as never, () => now);

        await expect(library.downloadAsset()).rejects.toThrow('Could not download asset');
        expect(library.isBackingOff).toBe(true);

        await expect(library.downloadAsset()).rejects.toThrow('backing off');
        expect(assets.downloadAsset).toHaveBeenCalledTimes(1);

        now += EffectAssetDownloadLibrary.RETRY_BASE_MS;
        await expect(library.downloadAsset()).rejects.toThrow('Could not download asset');
        expect(assets.downloadAsset).toHaveBeenCalledTimes(2);

        now += EffectAssetDownloadLibrary.RETRY_BASE_MS;
        expect(library.isBackingOff).toBe(true);
    });
});

describe('effects waiting for a failed library', () =>
{
    it('are forgotten with their listeners, without an unhandled rejection', async () =>
    {
        const library = new EffectAssetDownloadLibrary('fx_missing', '1', '/%libname%.nitro', failingAssets() as never);
        const manager = new EffectAssetDownloadManager(null, null);
        const internals = manager as unknown as {
            getAvatarEffectPendingLibraries: (id: number) => EffectAssetDownloadLibrary[];
            _incompleteEffects: Map<string, unknown>;
            _effectListeners: Map<string, unknown[]>;
        };

        vi.spyOn(internals, 'getAvatarEffectPendingLibraries').mockReturnValue([ library ]);

        const unhandled = vi.fn();

        process.on('unhandledRejection', unhandled);
        manager.downloadAvatarEffect(9, { disposed: false, resetEffect: vi.fn(), dispose: vi.fn() } as never);
        await new Promise(resolve => setTimeout(resolve, 0));
        process.off('unhandledRejection', unhandled);

        expect(unhandled).not.toHaveBeenCalled();
        expect(internals._incompleteEffects.size).toBe(0);
        expect(internals._effectListeners.size).toBe(0);
    });

    it('do not keep the views that were disposed meanwhile', () =>
    {
        const library = new EffectAssetDownloadLibrary('fx_slow', '1', '/%libname%.nitro', { getCollection: () => null, downloadAsset: () => new Promise(() => undefined) } as never);
        const manager = new EffectAssetDownloadManager(null, null);
        const internals = manager as unknown as {
            getAvatarEffectPendingLibraries: (id: number) => EffectAssetDownloadLibrary[];
            _effectListeners: Map<string, unknown[]>;
        };
        const gone = { disposed: false, resetEffect: vi.fn(), dispose: vi.fn() };
        const current = { disposed: false, resetEffect: vi.fn(), dispose: vi.fn() };

        vi.spyOn(internals, 'getAvatarEffectPendingLibraries').mockReturnValue([ library ]);

        manager.downloadAvatarEffect(9, gone);
        gone.disposed = true;
        manager.downloadAvatarEffect(9, current);

        expect(internals._effectListeners.get('9')).toEqual([ current ]);
    });
});
