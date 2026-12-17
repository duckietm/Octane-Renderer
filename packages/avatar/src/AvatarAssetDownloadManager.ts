import { IAssetManager, IAvatarFigureContainer, IAvatarImageListener } from '@octane/api';
import { GetConfiguration } from '@octane/configuration';
import { AvatarRenderLibraryEvent, GetEventDispatcher, OctaneEvent, OctaneEventType } from '@octane/events';
import { loadGamedata } from '@octane/utils';
import { AvatarAssetDownloadLibrary } from './AvatarAssetDownloadLibrary';
import { AvatarStructure } from './AvatarStructure';

export class AvatarAssetDownloadManager
{
    private _assets: IAssetManager | null;
    private _structure: AvatarStructure | null;

    private _missingMandatoryLibs: string[] = [];
    private _figureMap: Map<string, AvatarAssetDownloadLibrary[]> = new Map();
    private _figureListeners: Map<string, IAvatarImageListener[]> = new Map();
    private _incompleteFigures: Map<string, AvatarAssetDownloadLibrary[]> = new Map();
    private _currentDownloads: AvatarAssetDownloadLibrary[] = [];
    private _libraryNames: Set<string> = new Set();
    private _libraryLoadedCallback: ((event: AvatarRenderLibraryEvent) => void) | null = null;

    constructor(assets: IAssetManager | null, structure: AvatarStructure | null)
    {
        this._assets = assets;
        this._structure = structure;
    }

    private static DEFAULT_MANDATORY_LIBS: string[] = ['hh_human_face'];
    /** The libraries the mandatory parts resolved to on the last boot, so the next one can start them early. */
    public static MANDATORY_LIBS_STORAGE_KEY: string = 'octane.boot.mandatoryAvatarLibs';
    /** Guessed on a first boot, when nothing is remembered yet. */
    private static SPECULATIVE_DEFAULT_LIBS: string[] = ['hh_human_body', 'hh_human_item'];
    private static LIBRARY_NAME_PATTERN: RegExp = /^[A-Za-z0-9_-]{1,64}$/;

    public async init(): Promise<void>
    {
        const configuredLibs = GetConfiguration().getValue<string[]>('avatar.mandatory.libraries') || [];

        this._missingMandatoryLibs = [ ...configuredLibs ];

        for(const lib of AvatarAssetDownloadManager.DEFAULT_MANDATORY_LIBS)
        {
            if(this._missingMandatoryLibs.indexOf(lib) === -1) this._missingMandatoryLibs.push(lib);
        }

        const url = GetConfiguration().getValue<string>('avatar.figuremap.url');

        if(!url || !url.length) throw new Error('Missing "avatar.figuremap.url" in config — add the figure map URL to your renderer-config.json');

        // The mandatory libraries start downloading while the figure map does; processMissingLibraries then
        // waits for the ones the map really names, and those share the download already under way.
        this.startSpeculativeMandatoryDownloads();

        let responseData: any;

        try
        {
            // Split-aware loader (tier manifest -> per-tier files -> merged).
            // The figuremap URL is a directory manifest, not a single JSON, so a
            // raw fetch yields { tiers: [...] } with no `libraries` and avatars
            // silently render empty. loadGamedata handles both split + single.
            responseData = await loadGamedata(url);
        }
        catch (fetchErr)
        {
            throw new Error(`Could not load figure map from "${ url }" — check "avatar.figuremap.url" in renderer-config.json (${ (fetchErr instanceof Error) ? fetchErr.message : String(fetchErr) })`);
        }

        this.processFigureMap(responseData.libraries);

        // Store callback for cleanup
        this._libraryLoadedCallback = (event: AvatarRenderLibraryEvent) => this.onLibraryLoaded(event);
        GetEventDispatcher().addEventListener(OctaneEventType.AVATAR_ASSET_DOWNLOADED, this._libraryLoadedCallback);

        await this.processMissingLibraries();
    }

    /** The library names worth starting before the figure map is in: the last boot's, or a guess on the first one. */
    public static readSpeculativeLibraries(storage: Pick<Storage, 'getItem'> | undefined): string[]
    {
        const libraries = new Set<string>();

        try
        {
            const remembered = JSON.parse(storage?.getItem(AvatarAssetDownloadManager.MANDATORY_LIBS_STORAGE_KEY) || 'null');

            if(Array.isArray(remembered))
            {
                for(const name of remembered)
                {
                    if((typeof name === 'string') && AvatarAssetDownloadManager.LIBRARY_NAME_PATTERN.test(name)) libraries.add(name);
                }
            }
        }
        catch
        {
            // A broken entry counts as none.
        }

        if(!libraries.size) for(const name of AvatarAssetDownloadManager.SPECULATIVE_DEFAULT_LIBS) libraries.add(name);

        return [ ...libraries ];
    }

    private startSpeculativeMandatoryDownloads(): void
    {
        if(!this._assets || !this._missingMandatoryLibs.length) return;

        const downloadTemplate = GetConfiguration().getValue<string>('avatar.asset.url', '');

        // Without the figure map the revision is unknown, and the address would not be the one the library asks for.
        if(!downloadTemplate || /%revision%/i.test(downloadTemplate)) return;

        for(const library of AvatarAssetDownloadManager.readSpeculativeLibraries(safeLocalStorage()))
        {
            // Settled here: a wrong guess is only a wasted download.
            this._assets.downloadAsset(downloadTemplate.replace(/%libname%/gi, library)).catch(() => false);
        }
    }

    public dispose(): void
    {
        if(this._libraryLoadedCallback)
        {
            GetEventDispatcher().removeEventListener(OctaneEventType.AVATAR_ASSET_DOWNLOADED, this._libraryLoadedCallback);
            this._libraryLoadedCallback = null;
        }

        this._figureMap.clear();
        this._figureListeners.clear();
        this._incompleteFigures.clear();
        this._currentDownloads = [];
        // The names decide which libraries the next figure map creates: kept, a later init created none.
        this._libraryNames.clear();
    }

    private processFigureMap(data: any): void
    {
        if(!data) return;

        const downloadUrl = GetConfiguration().getValue<string>('avatar.asset.url');

        for(const library of data)
        {
            if(!library) continue;

            const libraryName = (library.id as string);
            const revision = (library.revision || '');

            if(this._libraryNames.has(libraryName)) continue;

            this._libraryNames.add(libraryName);

            const downloadLibrary = new AvatarAssetDownloadLibrary(libraryName, revision, downloadUrl, this._assets);

            for(const part of (library.parts || []))
            {
                const id = (part.id as string);
                const type = (part.type as string);
                const partString = (type + ':' + id);

                let existing = this._figureMap.get(partString);

                if(!existing) existing = [];

                existing.push(downloadLibrary);

                this._figureMap.set(partString, existing);
            }
        }
    }

    private async processMissingLibraries(): Promise<void>
    {
        const promises: Promise<void>[] = [];
        const libraryNames = new Set<string>();

        this._missingMandatoryLibs.forEach(value =>
        {
            const libraries = this._figureMap.get(value);

            if(!libraries) return;

            for(const library of libraries)
            {
                if(AvatarAssetDownloadManager.LIBRARY_NAME_PATTERN.test(library.libraryName)) libraryNames.add(library.libraryName);

                promises.push(library.downloadAsset());
            }
        });

        this._missingMandatoryLibs = [];

        if(libraryNames.size)
        {
            try
            {
                safeLocalStorage()?.setItem(AvatarAssetDownloadManager.MANDATORY_LIBS_STORAGE_KEY, JSON.stringify([ ...libraryNames ]));
            }
            catch
            {
                // Storage full or blocked: the next boot guesses again.
            }
        }

        await Promise.all(promises);
    }

    /**
     * Forgets the figures waiting for a library that could not be downloaded: they cannot complete, and keeping them
     * kept their listeners for good. A figure asked for again after the library's wait retries it.
     */
    private onLibraryFailed(library: AvatarAssetDownloadLibrary): void
    {
        for(const [figure, libraries] of [ ...this._incompleteFigures.entries() ])
        {
            if(libraries.indexOf(library) === -1) continue;

            this._incompleteFigures.delete(figure);
            this._figureListeners.delete(figure);
        }
    }

    private onLibraryLoaded(event: AvatarRenderLibraryEvent): void
    {
        if(!event || !event.library) return;

        const loadedFigures: string[] = [];

        for(const [figure, libraries] of this._incompleteFigures.entries())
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
                loadedFigures.push(figure);

                const listeners = this._figureListeners.get(figure);

                if(listeners)
                {
                    for(const listener of listeners)
                    {
                        if(!listener || listener.disposed) continue;

                        listener.resetFigure(figure);
                    }
                }

                this._figureListeners.delete(figure);

                GetEventDispatcher().dispatchEvent(new OctaneEvent(OctaneEventType.AVATAR_ASSET_LOADED));
            }
        }

        for(const figure of loadedFigures)
        {
            if(!figure) continue;

            this._incompleteFigures.delete(figure);
        }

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

    public isAvatarFigureContainerReady(container: IAvatarFigureContainer): boolean
    {
        return !this.getAvatarFigurePendingLibraries(container).length;
    }

    private getAvatarFigurePendingLibraries(container: IAvatarFigureContainer): AvatarAssetDownloadLibrary[]
    {
        const pendingLibraries: AvatarAssetDownloadLibrary[] = [];

        if(!container || !this._structure) return pendingLibraries;

        const figureData = this._structure.figureData;

        if(!figureData) return pendingLibraries;

        const setKeys = container.getPartTypeIds();

        for(const key of setKeys)
        {
            const set = figureData.getSetType(key);

            if(!set) continue;

            const figurePartSet = set.getPartSet(container.getPartSetId(key));

            if(!figurePartSet) continue;

            for(const part of figurePartSet.parts)
            {
                if(!part) continue;

                const name = (part.type + ':' + part.id);
                const existing = this._figureMap.get(name);

                if(existing === undefined) continue;

                for(const library of existing)
                {
                    if(!library || library.isLoaded) continue;

                    if(pendingLibraries.indexOf(library) >= 0) continue;

                    pendingLibraries.push(library);
                }
            }
        }

        return pendingLibraries;
    }

    public isNftPartSet(partSet: { parts: { type: string, id: number }[] }): boolean
    {
        if(!partSet || !partSet.parts) return false;

        // NFT libraries re-declare shared base parts (hd:1, bd:1, lh:1,
        // rh:1, ...), so "any part in an NFT library" would classify base
        // figure sets as NFT. A set is NFT only when every library that can
        // serve one of its parts is an NFT library.
        const hasNftLibrary = false;

        for(const part of partSet.parts)
        {
            if(!part) continue;

            const name = (part.type + ':' + part.id);
            const libraries = this._figureMap.get(name);

            if(!libraries) continue;

            let hasNftLibrary = false;
            const hasStandardLibrary = false;

            for(const library of libraries)
            {
                if(!library) continue;

                if(!library.libraryName.toLowerCase().includes('nft')) return false;

                hasNftLibrary = true;
            }

            // Common body parts are intentionally repeated inside composite
            // NFT libraries. Only a part supplied exclusively by NFT assets is
            // evidence that the containing figure set is itself an NFT set.
            if(hasNftLibrary && !hasStandardLibrary) return true;
        }

        return hasNftLibrary;
    }

    public downloadAvatarFigure(container: IAvatarFigureContainer, listener: IAvatarImageListener | null): void
    {
        const figure = container.getFigureString();
        const pendingLibraries = this.getAvatarFigurePendingLibraries(container);

        if(pendingLibraries && pendingLibraries.length)
        {
            if(listener && !listener.disposed)
            {
                // Disposed avatars are dropped here, or a figure kept every view that ever asked for it.
                const listeners = (this._figureListeners.get(figure) ?? []).filter(existing => existing && !existing.disposed);

                if(listeners.indexOf(listener) === -1) listeners.push(listener);

                this._figureListeners.set(figure, listeners);
            }

            this._incompleteFigures.set(figure, pendingLibraries);

            for(const library of pendingLibraries)
            {
                if(!library) continue;

                // Not awaited: a failure used to surface as an unhandled rejection.
                library.downloadAsset().catch(() => this.onLibraryFailed(library));
            }
        }
        else
        {
            if(listener && !listener.disposed) listener.resetFigure(figure);
        }
    }
}

/** The page's localStorage, or undefined where reading it throws (blocked storage, sandboxed frames). */
const safeLocalStorage = (): Storage | undefined =>
{
    try
    {
        return globalThis.localStorage ?? undefined;
    }
    catch
    {
        return undefined;
    }
};
