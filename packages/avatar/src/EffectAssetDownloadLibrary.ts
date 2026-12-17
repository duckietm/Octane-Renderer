import { IAssetAnimation, IAssetManager, IEffectAssetDownloadLibrary } from '@octane/api';
import { AvatarRenderEffectLibraryEvent, GetEventDispatcher, OctaneEventType } from '@octane/events';

export class EffectAssetDownloadLibrary implements IEffectAssetDownloadLibrary
{
    public static DOWNLOAD_COMPLETE: string = 'EADL_DOWNLOAD_COMPLETE';

    private static NOT_LOADED: number = 0;
    private static LOADING: number = 1;
    private static LOADED: number = 2;

    // A failed effect library waits before it is asked for again, as AvatarAssetDownloadLibrary does: it used to stay
    // LOADING for good, so the effect could never load in that session.
    public static RETRY_BASE_MS: number = 30_000;
    public static RETRY_MAX_MS: number = 10 * 60_000;

    private _state: number = EffectAssetDownloadLibrary.NOT_LOADED;
    private _libraryName: string;
    private _revision: string;
    private _downloadUrl: string;
    private _assetManager: IAssetManager | null;
    private _animation: { [index: string]: IAssetAnimation } | null = null;
    private _failures: number = 0;
    private _retryAt: number = 0;
    private _now: () => number;

    constructor(libraryName: string, revision: string, downloadUrl: string, assetManager: IAssetManager | null, now: () => number = () => Date.now())
    {
        this._libraryName = libraryName;
        this._now = now;
        this._revision = revision;
        this._downloadUrl = downloadUrl;
        this._assetManager = assetManager;

        this._downloadUrl = this._downloadUrl.replace(/%libname%/gi, this._libraryName);
        this._downloadUrl = this._downloadUrl.replace(/%revision%/gi, this._revision);

        this.checkIsLoaded();
    }

    public async downloadAsset(): Promise<void>
    {
        if(!this._assetManager || (this._state === EffectAssetDownloadLibrary.LOADING) || (this._state === EffectAssetDownloadLibrary.LOADED)) return;

        if(!this.checkIsLoaded())
        {
            if(this.isBackingOff) throw new Error('Asset download backing off after a failure');

            this._state = EffectAssetDownloadLibrary.LOADING;

            let status = false;

            try
            {
                status = await this._assetManager.downloadAsset(this._downloadUrl);
            }
            finally
            {
                if(!status)
                {
                    this._state = EffectAssetDownloadLibrary.NOT_LOADED;
                    this._failures++;
                    this._retryAt = this._now() + Math.min(EffectAssetDownloadLibrary.RETRY_MAX_MS, EffectAssetDownloadLibrary.RETRY_BASE_MS * (2 ** (this._failures - 1)));
                }
                else
                {
                    this._failures = 0;
                    this._retryAt = 0;
                }
            }

            if(!status) throw new Error('Could not download asset');
        }

        if(this.checkIsLoaded()) GetEventDispatcher().dispatchEvent(new AvatarRenderEffectLibraryEvent(OctaneEventType.AVATAR_EFFECT_DOWNLOADED, this));
    }

    private checkIsLoaded(): boolean
    {
        if(!this._assetManager) return false;

        const asset = this._assetManager.getCollection(this._libraryName);

        if(!asset) return false;

        this._state = EffectAssetDownloadLibrary.LOADED;

        this._animation = (asset.data.animations ?? null);

        return true;
    }

    public get libraryName(): string
    {
        return this._libraryName;
    }

    public get animation(): { [index: string]: IAssetAnimation } | null
    {
        return this._animation;
    }

    /** Whether a failed download is still waiting before it may be tried again. */
    public get isBackingOff(): boolean
    {
        return (this._state === EffectAssetDownloadLibrary.NOT_LOADED) && (this._now() < this._retryAt);
    }

    public get isLoaded(): boolean
    {
        return (this._state === EffectAssetDownloadLibrary.LOADED);
    }
}
