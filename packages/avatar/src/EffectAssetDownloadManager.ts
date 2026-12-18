import { IAssetManager, IAvatarEffectListener } from '@octane/api';
import { GetConfiguration } from '@octane/configuration';
import { AvatarRenderEffectLibraryEvent, GetEventDispatcher, OctaneEvent, OctaneEventType } from '@octane/events';
import { loadGamedata, OctaneLogger } from '@octane/utils';
import { AvatarStructure } from './AvatarStructure';
import { EffectAssetDownloadLibrary } from './EffectAssetDownloadLibrary';

export class EffectAssetDownloadManager
{
    private _assets: IAssetManager | null;
    private _structure: AvatarStructure | null;

    private _missingMandatoryLibs: string[] = [];
    private _effectMap: Map<string, EffectAssetDownloadLibrary[]> = new Map();
    private _effectListeners: Map<string, IAvatarEffectListener[]> = new Map();
    private _incompleteEffects: Map<string, EffectAssetDownloadLibrary[]> = new Map();
    private _currentDownloads: EffectAssetDownloadLibrary[] = [];
    private _libraryNames: string[] = [];
    private _libraryLoadedCallback: ((event: AvatarRenderEffectLibraryEvent) => void) | null = null;

    constructor(assets: IAssetManager | null, structure: AvatarStructure | null)
    {
        this._assets = assets;
        this._structure = structure;
    }

    public async init(): Promise<void>
    {
        this._missingMandatoryLibs = GetConfiguration().getValue<string[]>('avatar.mandatory.effect.libraries') ?? [];

        const url = GetConfiguration().getValue<string>('avatar.effectmap.url');

        if(!url || !url.length) throw new Error('Missing "avatar.effectmap.url" in config — add the effect map URL to your renderer-config.json');

        let responseData: any;

        try
        {
            responseData = await loadGamedata(url);
        }
        catch (err)
        {
            throw new Error(`Could not load effect map from "${ url }" — check "avatar.effectmap.url" in renderer-config.json (${ (err instanceof Error) ? (err.message || err) : err })`);
        }

        this.processEffectMap(responseData.effects);

        // Store callback for cleanup
        this._libraryLoadedCallback = (event: AvatarRenderEffectLibraryEvent) => this.onLibraryLoaded(event);
        GetEventDispatcher().addEventListener(OctaneEventType.AVATAR_EFFECT_DOWNLOADED, this._libraryLoadedCallback);

        // The mandatory effects (the dances) are not needed before a room is entered, so the boot does not wait
        // for them: they load in the background and announce themselves like any effect that finished loading.
        // One that fails is logged instead of failing the avatar boot step.
        void this.processMissingLibraries()
            .then(() => GetEventDispatcher().dispatchEvent(new OctaneEvent(OctaneEventType.AVATAR_EFFECT_LOADED)))
            .catch(error => OctaneLogger.warn('[EffectAssetDownloadManager] Failed to preload the mandatory effects', error));
    }

    public dispose(): void
    {
        if(this._libraryLoadedCallback)
        {
            GetEventDispatcher().removeEventListener(OctaneEventType.AVATAR_EFFECT_DOWNLOADED, this._libraryLoadedCallback);
            this._libraryLoadedCallback = null;
        }

        this._effectMap.clear();
        this._effectListeners.clear();
        this._incompleteEffects.clear();
        this._currentDownloads = [];
        // The names decide which libraries the next effect map creates: kept, a later init created none.
        this._libraryNames = [];
    }

    private processEffectMap(data: any): void
    {
        if(!data) return;

        const downloadUrl = GetConfiguration().getValue<string>('avatar.asset.effect.url');

        for(const effect of data)
        {
            if(!effect) continue;

            const id = (effect.id as string);
            const libraryName = (effect.lib as string);
            const revision = (effect.revision || '');

            if(this._libraryNames.indexOf(libraryName) >= 0) continue;

            this._libraryNames.push(libraryName);

            const downloadLibrary = new EffectAssetDownloadLibrary(libraryName, revision, downloadUrl, this._assets);

            let existing = this._effectMap.get(id);

            if(!existing) existing = [];

            existing.push(downloadLibrary);

            this._effectMap.set(id, existing);
        }
    }

    private async processMissingLibraries(): Promise<void>
    {
        const promises: Promise<void>[] = [];

        this._missingMandatoryLibs.forEach(value =>
        {
            const libraries = this._effectMap.get(value);

            if(libraries) for(const library of libraries) promises.push(library.downloadAsset());
        });

        this._missingMandatoryLibs = [];

        await Promise.all(promises);
    }

    /** Effects waiting for a library that failed are forgotten with their listeners; a later request tries again. */
    private onLibraryFailed(library: EffectAssetDownloadLibrary): void
    {
        for(const [id, libraries] of [ ...this._incompleteEffects.entries() ])
        {
            if(libraries.indexOf(library) === -1) continue;

            this._incompleteEffects.delete(id);
            this._effectListeners.delete(id);
        }
    }

    private onLibraryLoaded(event: AvatarRenderEffectLibraryEvent): void
    {
        if(!event || !event.library) return;

        const loadedEffects: string[] = [];

        this._structure?.registerAnimation(event.library.animation);

        for(const [id, libraries] of this._incompleteEffects.entries())
        {
            let isReady = true;

            for(const library of libraries)
            {
                if(!library || library.isLoaded) continue;

                isReady = false;

                break;
            }

            if(isReady)
            {
                loadedEffects.push(id);

                const listeners = this._effectListeners.get(id);

                if(listeners)
                {
                    for(const listener of listeners)
                    {
                        if(!listener || listener.disposed) continue;

                        listener.resetEffect(parseInt(id));
                    }
                }

                this._effectListeners.delete(id);

                GetEventDispatcher().dispatchEvent(new OctaneEvent(OctaneEventType.AVATAR_EFFECT_LOADED));
            }
        }

        for(const id of loadedEffects) this._incompleteEffects.delete(id);

        let index = 0;

        while(index < this._currentDownloads.length)
        {
            const download = this._currentDownloads[index];

            if(download)
            {
                if(download.libraryName === event.library.libraryName) this._currentDownloads.splice(index, 1);
            }

            index++;
        }
    }

    public isAvatarEffectReady(effect: number): boolean
    {
        return !this.getAvatarEffectPendingLibraries(effect).length;
    }

    private getAvatarEffectPendingLibraries(id: number): EffectAssetDownloadLibrary[]
    {
        const pendingLibraries: EffectAssetDownloadLibrary[] = [];

        if(!this._structure) return pendingLibraries;

        const libraries = this._effectMap.get(id.toString());

        if(libraries)
        {
            for(const library of libraries)
            {
                if(!library || library.isLoaded) continue;

                if(pendingLibraries.indexOf(library) === -1) pendingLibraries.push(library);
            }
        }

        return pendingLibraries;
    }

    public downloadAvatarEffect(id: number, listener: IAvatarEffectListener): void
    {
        const pendingLibraries = this.getAvatarEffectPendingLibraries(id);

        if(pendingLibraries && pendingLibraries.length)
        {
            if(listener && !listener.disposed)
            {
                // Disposed avatars are dropped here, or an effect whose library is slow kept every view that asked for it.
                const listeners = (this._effectListeners.get(id.toString()) ?? []).filter(existing => existing && !existing.disposed);

                if(listeners.indexOf(listener) === -1) listeners.push(listener);

                this._effectListeners.set(id.toString(), listeners);
            }

            this._incompleteEffects.set(id.toString(), pendingLibraries);

            for(const library of pendingLibraries)
            {
                if(!library) continue;

                library.downloadAsset().catch(() => this.onLibraryFailed(library));
            }
        }
        else
        {
            if(listener && !listener.disposed) listener.resetEffect(id);
        }
    }
}
