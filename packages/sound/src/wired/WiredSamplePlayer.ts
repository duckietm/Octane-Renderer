import { OctaneLogger } from '@octane/utils';
import { MusicAudio, MusicSample, MusicVoice, WebAudioMusicAudio } from '../music/MusicAudio';

/** Official `WiredSamplePlaybackManager`: at most this many WIRED samples sound at once; more are dropped. */
export const WIRED_SAMPLE_MAX_CONCURRENT: number = 6;

/** The same sample asked again within this many ms of its last start is dropped. */
export const WIRED_SAMPLE_REPEAT_MS: number = 30;

/** Trax sample ids a WIRED box can play: packs 1-72 (1-648), pack 80 (737-745) and pack 81 (746-754). */
export const isWiredSampleId = (sampleId: number): boolean =>
{
    if(!Number.isInteger(sampleId)) return false;

    if((sampleId >= 1) && (sampleId <= 648)) return true;

    return ((sampleId >= 737) && (sampleId <= 754));
};

/** The download url of a sample: base url + template, `%typeid%` replaced by the sample id. */
export const getWiredSampleUrl = (baseUrl: string, template: string, sampleId: number): string | null =>
{
    const url = (baseUrl + template);

    if(!url.length) return null;

    return url.replace(/%typeid%/gi, sampleId.toString());
};

interface IWiredSampleVoice
{
    sampleId: number;
    /** When the sample stops sounding; Infinity while it still loads. */
    endsAt: number;
    voice: MusicVoice | null;
}

/**
 * Plays the trax samples WIRED sends (`WiredSamplePlayEvent`) on their own output, at the WIRED volume. Samples are
 * downloaded once and cached; a room change stops them.
 */
export class WiredSamplePlayer
{
    private _cache: Map<number, MusicSample> = new Map();
    private _loading: Map<number, Promise<MusicSample | null>> = new Map();
    private _voices: IWiredSampleVoice[] = [];
    private _startedAt: Map<number, number> = new Map();
    private _roomId: number = -1;
    private _generation: number = 0;
    private _volume: number = 1;
    private _disposed: boolean = false;

    constructor(
        private readonly _resolveUrl: (sampleId: number) => string | null,
        private readonly _audio: MusicAudio = new WebAudioMusicAudio(),
        private readonly _now: () => number = () => Date.now())
    {}

    /** The room the player is in; -1 when none. A different room stops every sample. */
    public setRoomId(roomId: number): void
    {
        if(roomId === this._roomId) return;

        this.stopAll();
        this._roomId = roomId;
    }

    /** 0-1; 0 mutes. */
    public setVolume(volume: number): void
    {
        this._volume = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 1));
        this._audio.setVolume(this._volume);
    }

    /**
     * Starts a sample the server sent for `roomId` (-1 = any room). Answers whether it was accepted: an unknown
     * sample, another room, a muted volume, a repeat within 30 ms or a seventh sample at once are dropped.
     */
    public play(roomId: number, sampleId: number): boolean
    {
        if(this._disposed) return false;

        if(!isWiredSampleId(sampleId)) return false;

        if((roomId !== -1) && (this._roomId !== -1) && (roomId !== this._roomId)) return false;

        if(this._volume <= 0) return false;

        const now = this._now();

        this.prune(now);

        const startedAt = this._startedAt.get(sampleId);

        if((startedAt !== undefined) && ((now - startedAt) <= WIRED_SAMPLE_REPEAT_MS)) return false;

        if(this._voices.length >= WIRED_SAMPLE_MAX_CONCURRENT) return false;

        const entry: IWiredSampleVoice = { sampleId, endsAt: Infinity, voice: null };
        const generation = this._generation;

        this._startedAt.set(sampleId, now);
        this._voices.push(entry);

        this.getSample(sampleId)
            .then(sample => this.start(entry, generation, sample))
            .catch(error => OctaneLogger.error(error));

        return true;
    }

    /** Stops every sample, also those still loading. */
    public stopAll(): void
    {
        this._generation++;

        for(const entry of this._voices) entry.voice?.stop();

        this._voices = [];
        this._startedAt.clear();
    }

    public dispose(): void
    {
        if(this._disposed) return;

        this.stopAll();

        for(const sample of this._cache.values()) sample.unload();

        this._cache.clear();
        this._loading.clear();
        this._audio.stopAll();
        this._disposed = true;
    }

    /** Samples sounding or loading now. */
    public get activeCount(): number
    {
        this.prune(this._now());

        return this._voices.length;
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    public get volume(): number
    {
        return this._volume;
    }

    private start(entry: IWiredSampleVoice, generation: number, sample: MusicSample | null): void
    {
        if((generation !== this._generation) || this._disposed) return;

        if(!sample)
        {
            this.remove(entry);

            return;
        }

        entry.voice = sample.play();
        entry.endsAt = (this._now() + (sample.duration * 1000));
    }

    private remove(entry: IWiredSampleVoice): void
    {
        const index = this._voices.indexOf(entry);

        if(index >= 0) this._voices.splice(index, 1);
    }

    private prune(now: number): void
    {
        this._voices = this._voices.filter(entry => (entry.endsAt > now));
    }

    private getSample(sampleId: number): Promise<MusicSample | null>
    {
        const cached = this._cache.get(sampleId);

        if(cached) return Promise.resolve(cached);

        const loading = this._loading.get(sampleId);

        if(loading !== undefined) return loading;

        const load = this.loadSample(sampleId);

        this._loading.set(sampleId, load);

        return load;
    }

    private async loadSample(sampleId: number): Promise<MusicSample | null>
    {
        const url = this._resolveUrl(sampleId);

        try
        {
            if(!url) return null;

            const sample = await this._audio.load(url);

            if(this._disposed)
            {
                sample.unload();

                return null;
            }

            this._cache.set(sampleId, sample);

            return sample;
        }
        catch (error)
        {
            OctaneLogger.error('failed to load wired sample ' + sampleId, error);

            return null;
        }
        finally
        {
            this._loading.delete(sampleId);
        }
    }
}
