import { GetEventDispatcher, SoundManagerEvent } from '@octane/events';
import { OctaneLogger } from '@octane/utils';
import { TraxData } from '../trax/TraxData';
import { MusicAudio, MusicSample, MusicVoice, WebAudioMusicAudio } from './MusicAudio';
import { TraxNote, buildTraxTimeline, isTraxRest } from './TraxTimeline';

const MAX_CACHED_SAMPLES = 64;
/** How often notes are handed to the audio clock. */
const TICK_MS = 250;
/** Seconds of notes handed over ahead of time: a browser slows the timer of a hidden tab down to once a second. */
const SCHEDULE_AHEAD_SECONDS = 2.5;
/** Seconds between handing over the first note and hearing it. */
const START_LEAD_SECONDS = 0.05;
/** The song is laid on the audio clock again when that clock stood still for longer than this (sleep, a phone call). */
const MAX_CLOCK_DRIFT_SECONDS = 0.25;

export interface MusicPlayOptions
{
    fadeInSeconds?: number;
    fadeOutSeconds?: number;
    /** The song runs on while its samples load or the browser holds the sound back, so everyone in a room hears the same part. */
    keepPace?: boolean;
}

/**
 * Plays trax songs. Notes are scheduled on the audio clock a little ahead, so they start exactly on their bar however
 * busy the page is; the wall clock decides where the song is and when it ends.
 */
export class MusicPlayer
{
    private _currentSong: TraxData | undefined;
    private _currentSongId: number = -1;
    private _notes: TraxNote[] = [];
    private _nextNote: number = 0;
    private _startPos: number = 0;
    private _endPos: number = 0;
    private _startedAt: number | null = null;
    /** Audio clock time of the song's first second, null while nothing is laid on that clock. */
    private _anchor: number | null = null;
    private _fadeInSeconds: number = 0;
    private _fadeOutSeconds: number = 0;
    private _isFadingOut: boolean = false;

    private _cache: Map<number, MusicSample> = new Map();
    private _loading: Map<number, Promise<MusicSample>> = new Map();

    private _tickerInterval: number | undefined;
    private _stopTimer: number | undefined;
    private _playGeneration: number = 0;
    private _auditionSample: MusicSample | null = null;
    private _auditionVoice: MusicVoice | null = null;
    private _auditionGeneration: number = 0;

    constructor(private readonly _sampleUrl: string, private readonly _audio: MusicAudio = new WebAudioMusicAudio())
    {}

    /**
     * Loads the samples of a song, then plays it, unless a newer request or a stop came in meanwhile. The song before it
     * ends at once. `playLength` is the second of the song it ends at, the whole song when it is 0 or less.
     */
    public async preloadAndPlay(song: string, currentSongId: number, startPos: number = 0, playLength: number = -1, options: MusicPlayOptions = {}): Promise<void>
    {
        const nextSong = new TraxData(song);
        const requestedAt = Date.now();

        this.reset(new Set(nextSong.getSampleIds()));
        this._currentSong = nextSong;
        this._currentSongId = currentSongId;

        const generation = this._playGeneration;

        await this.loadSamples(nextSong);

        if(generation !== this._playGeneration) return;

        const timeline = buildTraxTimeline(nextSong.channels, id => (this._cache.get(id)?.duration ?? 0), nextSong.metaCutMode);

        this._notes = timeline.notes;
        this._startPos = Math.max(0, startPos);
        this._endPos = (playLength > 0) ? Math.min(playLength, timeline.length) : timeline.length;
        this._fadeInSeconds = Math.max(0, options.fadeInSeconds ?? 0);
        this._fadeOutSeconds = Math.max(0, options.fadeOutSeconds ?? 0);
        this._startedAt = options.keepPace ? requestedAt : null;

        if(!this._audio.unlocked) this._audio.unlock().catch(error => OctaneLogger.error(error));

        this._tickerInterval = window.setInterval(() => this.tick(), TICK_MS);
        this.tick();
    }

    private reset(keepSampleIds: ReadonlySet<number> = new Set()): void
    {
        this._playGeneration++;
        window.clearInterval(this._tickerInterval);
        window.clearTimeout(this._stopTimer);

        this._audio.stopAll();
        this.unloadSamples(keepSampleIds);
        this._tickerInterval = undefined;
        this._stopTimer = undefined;
        this._currentSongId = -1;
        this._currentSong = undefined;
        this._notes = [];
        this._nextNote = 0;
        this._startPos = 0;
        this._endPos = 0;
        this._startedAt = null;
        this._anchor = null;
        this._fadeInSeconds = 0;
        this._fadeOutSeconds = 0;
        this._isFadingOut = false;
    }

    /** Stops the song and its ticker without reporting it complete: nothing listens any more. */
    public dispose(): void
    {
        this.reset();
    }

    /** Ends the song and reports it complete, after its fade-out unless `immediate`. */
    public stop(immediate: boolean = false): void
    {
        if(immediate || (this._anchor === null) || (this._fadeOutSeconds <= 0))
        {
            this.finish();

            return;
        }

        if(this._stopTimer !== undefined) return;

        const position = this.position;
        const seconds = Math.max(0, Math.min(this._fadeOutSeconds, this._endPos - position));
        const now = this._audio.time;

        this._isFadingOut = true;
        this._audio.fade(this.getLevel(position), 0, now, now + seconds);
        this._stopTimer = window.setTimeout(() => this.finish(), seconds * 1000);
    }

    private finish(): void
    {
        const songId = this._currentSongId;

        this.reset();
        GetEventDispatcher().dispatchEvent(new SoundManagerEvent(SoundManagerEvent.TRAX_SONG_COMPLETE, songId));
    }

    public setVolume(volume: number): void
    {
        this._audio.setVolume(volume);
    }

    public getVolume(): number
    {
        return this._audio.getVolume();
    }

    public async getSample(id: number): Promise<MusicSample>
    {
        const sample = this._cache.get(id);

        if(sample) return sample;

        // Requests for a sample already loading share that load: a second copy would never be unloaded.
        let loading = this._loading.get(id);

        if(loading === undefined)
        {
            loading = this.loadSample(id).finally(() => this._loading.delete(id));
            this._loading.set(id, loading);
        }

        return loading;
    }

    public async playSampleOnce(sampleId: number): Promise<void>
    {
        this.stopSampleOnce();

        // A newer sample or a stop while this one loads wins: two quick clicks played both samples over each other.
        const generation = this._auditionGeneration;
        const sample = await this.getSample(sampleId);

        if(!this._audio.unlocked) await this._audio.unlock();

        if(generation !== this._auditionGeneration) return;

        this._auditionSample = sample;
        this._auditionVoice = sample.play();
    }

    public stopSampleOnce(): void
    {
        this._auditionGeneration++;
        this._auditionVoice?.stop();

        this._auditionSample = null;
        this._auditionVoice = null;
    }

    /** Loads the samples of a song that plays soon, so it starts without a wait. */
    public async preloadSamplesForSong(song: string): Promise<void>
    {
        await this.loadSamples(new TraxData(song));
    }

    private async loadSamples(song: TraxData): Promise<void>
    {
        await Promise.all(song.getSampleIds().filter(id => !isTraxRest(id)).map(id => this.getSample(id)));
    }

    private async loadSample(sampleId: number): Promise<MusicSample>
    {
        let sample: MusicSample;

        try
        {
            sample = await this._audio.load(this._sampleUrl.replace('%sample%', sampleId.toString()));
        }
        catch (error)
        {
            OctaneLogger.error('failed to load sample ' + sampleId, error);

            throw new Error('failed to load sample ' + sampleId);
        }

        if(this._cache.size >= MAX_CACHED_SAMPLES) this.unloadSamples(this.currentSampleIds, 1);

        this._cache.set(sampleId, sample);

        return sample;
    }

    private get currentSampleIds(): ReadonlySet<number>
    {
        return new Set(this._currentSong ? this._currentSong.getSampleIds() : []);
    }

    // Frees decoded audio for cached samples the current song does not use,
    // oldest first; the audition sample is dropped with its cache entry.
    private unloadSamples(keepSampleIds: ReadonlySet<number>, limit: number = Infinity): void
    {
        for(const [id, sample] of this._cache)
        {
            if(limit <= 0) return;

            if(keepSampleIds.has(id)) continue;

            if(sample === this._auditionSample) this.stopSampleOnce();

            sample.unload();
            this._cache.delete(id);
            limit--;
        }
    }

    /** Second of the song the wall clock is at. */
    private get position(): number
    {
        if(this._startedAt === null) return this._startPos;

        return this._startPos + ((Date.now() - this._startedAt) / 1000);
    }

    /** Loudness of the song, 0-1, at a second of it. */
    private getLevel(position: number): number
    {
        const fadeIn = (this._fadeInSeconds > 0) ? ((position - this._startPos) / this._fadeInSeconds) : 1;
        const fadeOut = (this._fadeOutSeconds > 0) ? ((this._endPos - position) / this._fadeOutSeconds) : 1;

        return Math.max(0, Math.min(1, fadeIn, fadeOut));
    }

    private tick(): void
    {
        if((this._startedAt !== null) && (this.position >= this._endPos))
        {
            this.finish();

            return;
        }

        if(this._stopTimer !== undefined) return;

        if(!this._audio.unlocked)
        {
            this.releaseAnchor();

            return;
        }

        if(this._startedAt === null) this._startedAt = Date.now();

        const position = this.position;

        if((this._anchor !== null) && (Math.abs(this._audio.time + START_LEAD_SECONDS - this._anchor - position) > MAX_CLOCK_DRIFT_SECONDS)) this.releaseAnchor();

        const anchor = this._anchor ?? this.anchorAt(position);

        while((this._nextNote < this._notes.length) && (this._notes[this._nextNote].start < (position + SCHEDULE_AHEAD_SECONDS)))
        {
            this.schedule(this._notes[this._nextNote], anchor, 0);
            this._nextNote++;
        }

        const fadeOutPos = this._endPos - this._fadeOutSeconds;

        if((this._fadeOutSeconds > 0) && !this._isFadingOut && ((position + SCHEDULE_AHEAD_SECONDS) >= fadeOutPos))
        {
            const from = Math.max(position, fadeOutPos);

            this._isFadingOut = true;
            this._audio.fade(this.getLevel(from), 0, anchor + from, anchor + this._endPos);
        }
    }

    private releaseAnchor(): void
    {
        if(this._anchor === null) return;

        this._audio.stopAll();
        this._anchor = null;
        this._isFadingOut = false;
    }

    /** Lays the song on the audio clock at a second of it, and starts the notes that are under way there. */
    private anchorAt(position: number): number
    {
        const anchor = this._audio.time + START_LEAD_SECONDS - position;
        const fadeInEnd = Math.max(position, this._startPos + this._fadeInSeconds);

        this._anchor = anchor;
        this._audio.fade(this.getLevel(position), 1, anchor + position, anchor + fadeInEnd);
        this._nextNote = this._notes.findIndex(note => note.start >= position);

        if(this._nextNote === -1) this._nextNote = this._notes.length;

        for(const note of this._notes.slice(0, this._nextNote))
        {
            if(note.end > position) this.schedule(note, anchor, position - note.start);
        }

        return anchor;
    }

    private schedule(note: TraxNote, anchor: number, offset: number): void
    {
        const sample = this._cache.get(note.sampleId);

        if(!sample || (offset >= sample.duration)) return;

        sample.schedule(anchor + note.start + offset, offset, anchor + Math.min(note.end, this._endPos));
    }
}
