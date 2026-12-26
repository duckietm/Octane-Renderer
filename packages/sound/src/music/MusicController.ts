import { IAdvancedMap, IMessageEvent, IMusicController, IPlaylistController, ISongInfo } from '@octane/api';
import { GetCommunication, GetNowPlayingMessageComposer, GetSongInfoMessageComposer, GetUserSongDisksMessageComposer, TraxEditorSongsEvent, TraxSongInfoMessageEvent, UserSongDisksInventoryMessageEvent } from '@octane/communication';
import { GetConfiguration } from '@octane/configuration';
import { GetEventDispatcher, NotifyPlayedSongEvent, NowPlayingEvent, RoomObjectSoundMachineEvent, SongDiskInventoryReceivedEvent, SongInfoReceivedEvent, SoundManagerEvent } from '@octane/events';
import { AdvancedMap, OctaneLogger } from '@octane/utils';
import { GetSoundManager } from '../GetSoundManager';
import { SongDataEntry, SongStartRequestData } from '../common';
import { TraxData } from '../trax/TraxData';
import { JukeboxPlaylistController } from './JukeboxPlaylistController';
import { MusicPlayer } from './MusicPlayer';
import { MusicPriorities } from './MusicPriorities';
import { TRAX_BAR_SECONDS } from './TraxTimeline';

export class MusicController implements IMusicController
{
    public static readonly SKIP_POSITION_SET: number = -1;
    private static readonly MAXIMUM_NOTIFY_PRIORITY: number = MusicPriorities.PRIORITY_ROOM_PLAYLIST;

    private _timerInstance: number | undefined = undefined;
    private _songRequestList: number[] = [];
    private _requestedSongs: Map<number, boolean> = new Map();
    /** When each song's info was last asked for and has not come yet: an answer that never came blocked the song for good. */
    private _songRequestSentAt: Map<number, number> = new Map();
    public static readonly SONG_REQUEST_RETRY_MS: number = 10_000;
    private _availableSongs: Map<number, SongDataEntry> = new Map();
    private _songRequestsPerPriority: (SongStartRequestData | undefined)[] = [];
    // Starts at 0 per priority: an empty slot made the first count NaN, and a NaN count never equals the count of
    // the song playing, so the end of the first song at a priority was never matched to its request.
    private _songRequestCountsPerPriority: number[] = new Array(MusicPriorities.PRIORITY_COUNT).fill(0);
    private _diskInventoryMissingData: Set<number> = new Set();
    private _songDiskInventory: IAdvancedMap<number, number> = new AdvancedMap();
    private _priorityPlaying: number = -1;
    /** A trax editor preview is playing past the controller: when it ends, the room's music starts again. */
    private _previewing: boolean = false;
    private _requestNumberPlaying: number = -1;
    private _roomItemPlaylist: IPlaylistController | undefined;
    private _jukeboxRoomId: number = -1;
    /** The jukeboxes and sound machines of the room: a room from before sound machines played holds several. */
    private _jukeboxObjectIds: Set<number> = new Set();
    private _musicPlayer: MusicPlayer | undefined;

    private _songIdPlaying: number = -1;
    private _previousNotifiedSongId: number = -1;
    private _previousNotificationTime: number = -1;
    private _messageEvents: IMessageEvent[] = [];

    constructor()
    {
        this.onJukeboxInit = this.onJukeboxInit.bind(this);
        this.onJukeboxDispose = this.onJukeboxDispose.bind(this);

        this.onTraxSongComplete = this.onTraxSongComplete.bind(this);
    }

    public init(): void
    {
        // Store message events for cleanup
        this._messageEvents.push(
            GetCommunication().registerMessageEvent(new TraxSongInfoMessageEvent(this.onTraxSongInfoMessageEvent.bind(this))),
            GetCommunication().registerMessageEvent(new UserSongDisksInventoryMessageEvent(this.onSongDiskInventoryMessage.bind(this))),
            GetCommunication().registerMessageEvent(new TraxEditorSongsEvent(this.onTraxEditorSongsEvent.bind(this)))
        );

        this._musicPlayer = new MusicPlayer(GetConfiguration().getValue<string>('external.samples.url'));

        GetEventDispatcher().addEventListener(RoomObjectSoundMachineEvent.JUKEBOX_INIT, this.onJukeboxInit);
        GetEventDispatcher().addEventListener(RoomObjectSoundMachineEvent.JUKEBOX_DISPOSE, this.onJukeboxDispose);
        GetEventDispatcher().addEventListener(SoundManagerEvent.TRAX_SONG_COMPLETE, this.onTraxSongComplete);
    }

    public getRoomItemPlaylist(roomId?: number): IPlaylistController | undefined
    {
        return this._roomItemPlaylist;
    }

    public get songDiskInventory(): IAdvancedMap<number, number>
    {
        return this._songDiskInventory;
    }

    public getSongDiskInventorySize(): number
    {
        return this._songDiskInventory.length;
    }

    public getSongDiskInventoryDiskId(index: number): number
    {
        if(((index >= 0) && (index < this._songDiskInventory.length)))
        {
            return (this._songDiskInventory.getKey(index) ?? -1);
        }
        return -1;
    }

    public getSongDiskInventorySongId(index: number): number
    {
        if(((index >= 0) && (index < this._songDiskInventory.length)))
        {
            return (this._songDiskInventory.getWithIndex(index) ?? -1);
        }
        return -1;
    }

    public getSongInfo(songId: number): ISongInfo | undefined
    {
        const songDataEntry = this.getSongDataEntry(songId);
        if(!songDataEntry)
        {
            this.requestSongInfoWithoutSamples(songId);
        }
        return songDataEntry;
    }

    public getSongIdPlayingAtPriority(priority: number): number
    {
        if(priority !== this._priorityPlaying)
        {
            return -1;
        }
        return this._songIdPlaying;
    }

    public stop(priority: number): void
    {
        const isCurrentPlayingPriority = (priority === this._priorityPlaying);
        const isTopRequestPriority = (this.getTopRequestPriority() === priority);
        if(isCurrentPlayingPriority)
        {
            this.resetSongStartRequest(priority);
            this.stopSongAtPriority(priority);
        }
        else
        {
            this.resetSongStartRequest(priority);
            if(isTopRequestPriority)
            {
                this.reRequestSongAtPriority(this._priorityPlaying);
            }
        }
    }

    /**
     * Plays a raw trax song-data string directly, bypassing the song-id
     * machinery — used by the trax editor to audition unsaved compositions.
     * The start is counted in song units of two seconds, as the editor draws them.
     */
    public async previewTraxData(songData: string, startPosSeconds: number = 0): Promise<void>
    {
        this.stop(MusicPriorities.PRIORITY_PURCHASE_PREVIEW);

        // The player stops the song the controller started without telling it (it echoes song -1), so the controller
        // used to believe that song was still playing and ignored every later song: the room went silent until a
        // reload. It forgets it here; its request stays and plays again once the preview ends.
        this._priorityPlaying = -1;
        this._songIdPlaying = -1;
        this._requestNumberPlaying = -1;
        this._previewing = true;

        this._musicPlayer?.setVolume(GetSoundManager().traxVolume);
        await this._musicPlayer?.preloadAndPlay(songData, -1, Math.max(0, startPosSeconds) * (TRAX_BAR_SECONDS / 2), -1);
    }

    public stopPreview(): void
    {
        this._musicPlayer?.stop(true);
    }

    /** Auditions a single sample once (trax editor sample buttons). */
    public async previewSample(sampleId: number): Promise<void>
    {
        this._musicPlayer?.setVolume(GetSoundManager().traxVolume);
        await this._musicPlayer?.playSampleOnce(sampleId);
    }

    public stopSamplePreview(): void
    {
        this._musicPlayer?.stopSampleOnce();
    }

    /** Asks for a song that plays soon: its info, and its samples as soon as that is known. */
    public addSongInfoRequest(songId: number): void
    {
        const song = this.getSongDataEntry(songId);

        if(song) this.preloadSamples(song);
        else this.requestSong(songId, true);
    }

    private preloadSamples(song: SongDataEntry): void
    {
        this._musicPlayer?.preloadSamplesForSong(song.songData).catch(error => OctaneLogger.warn('song ' + song.id + ' was not loaded ahead', error));
    }

    public requestSongInfoWithoutSamples(songId: number): void
    {
        this.requestSong(songId, false);
    }

    public requestUserSongDisks(): void
    {
        GetCommunication().connection.send(new GetUserSongDisksMessageComposer());
    }

    public updateVolume(volume: number): void
    {
        this._musicPlayer?.setVolume(volume);
    }

    public dispose(): void
    {
        if(this._timerInstance)
        {
            clearTimeout(this._timerInstance);
            this._timerInstance = undefined;
        }

        // Remove message events
        for(const event of this._messageEvents)
        {
            GetCommunication().removeMessageEvent(event);
        }
        this._messageEvents = [];

        GetEventDispatcher().removeEventListener(RoomObjectSoundMachineEvent.JUKEBOX_INIT, this.onJukeboxInit);
        GetEventDispatcher().removeEventListener(RoomObjectSoundMachineEvent.JUKEBOX_DISPOSE, this.onJukeboxDispose);
        GetEventDispatcher().removeEventListener(SoundManagerEvent.TRAX_SONG_COMPLETE, this.onTraxSongComplete);

        // The player's one-second ticker kept running, and kept the song playing, after the controller was gone.
        this._musicPlayer?.dispose();
        this._musicPlayer = undefined;

        // The jukebox playlist kept its packet listeners, and the requests of the old session stayed queued.
        this.disposeRoomPlaylist();
        this._jukeboxObjectIds.clear();
        this._songRequestList = [];
        this._requestedSongs.clear();
        this._songRequestSentAt.clear();
        this._songRequestsPerPriority = [];
        this._songRequestCountsPerPriority = new Array(MusicPriorities.PRIORITY_COUNT).fill(0);
        this._priorityPlaying = -1;
        this._requestNumberPlaying = -1;
        this._songIdPlaying = -1;
    }

    public get samplesIdsInUse(): number[]
    {
        let request: SongStartRequestData | undefined;
        let songEntry: SongDataEntry | undefined;
        let sampleIds: number[] = [];
        for(let i = 0; i < this._songRequestsPerPriority.length; i++)
        {
            request = this._songRequestsPerPriority[i];

            if(request)
            {
                songEntry = this._availableSongs.get(request.songId);
                if(songEntry)
                {
                    const songData = songEntry.songData;
                    if(songData.length > 0)
                    {
                        const traxData = new TraxData(songData);
                        sampleIds = sampleIds.concat(traxData.getSampleIds());
                    }
                }
            }
        }
        return sampleIds;
    }

    public onSongLoaded(songId: number): void
    {
        const priority = this.getTopRequestPriority();
        if(priority >= 0)
        {
            const songIdAtTopPriority = this.getSongIdRequestedAtPriority(priority);
            if(songId === songIdAtTopPriority)
            {
                this.playSongObject(priority, songId);
            }
        }
    }

    public samplesUnloaded(_sampleIds: number[]): void
    {
        // Samples are loaded and kept per song by MusicPlayer, so there is no cache here to clear.
    }

    protected onTraxSongComplete(event: SoundManagerEvent): void
    {
        if((event.id === -1) && this._previewing && (this._priorityPlaying === -1))
        {
            this._previewing = false;
            this.playSongWithHighestPriority();

            return;
        }

        if(this.getSongIdPlayingAtPriority(this._priorityPlaying) === event.id)
        {
            if(((this.getTopRequestPriority() === this._priorityPlaying) && (this.getSongRequestCountAtPriority(this._priorityPlaying) === this._requestNumberPlaying)))
            {
                this.resetSongStartRequest(this._priorityPlaying);
            }
            const priorityPlaying = this._priorityPlaying;
            this.playSongWithHighestPriority();
            if(priorityPlaying >= MusicPriorities.PRIORITY_SONG_PLAY)
            {
                GetEventDispatcher().dispatchEvent(new NowPlayingEvent(NowPlayingEvent.NPW_USER_STOP_SONG, priorityPlaying, event.id, -1));
            }
        }
    }

    private onTraxSongInfoMessageEvent(event: TraxSongInfoMessageEvent): void
    {
        const parser = event.getParser();

        for(const song of parser.songs)
        {
            this._songRequestSentAt.delete(song.id);

            // a song edited since it was cached (same id, new track, name or length) takes the new info instead of keeping the old one
            if(this.refreshSongEntry(song.id, song.length, song.name, song.creator, song.data))
            {
                GetEventDispatcher().dispatchEvent(new SongInfoReceivedEvent(SongInfoReceivedEvent.SIR_TRAX_SONG_INFO_RECEIVED, song.id));
                continue;
            }

            const songAvailable = !!this.getSongDataEntry(song.id);
            const areSamplesRequested = !!this.areSamplesRequested(song.id);

            if(!songAvailable)
            {
                const songInfoEntry: SongDataEntry = new SongDataEntry(song.id, song.length, song.name, song.creator, song.data);
                this._availableSongs.set(song.id, songInfoEntry);

                const topRequestPriotityIndex: number = this.getTopRequestPriority();
                const songId: number = this.getSongIdRequestedAtPriority(topRequestPriotityIndex);
                if(song.id === songId)
                {
                    this.playSongObject(topRequestPriotityIndex, songId);
                }
                else if(areSamplesRequested) this.preloadSamples(songInfoEntry);
                GetEventDispatcher().dispatchEvent(new SongInfoReceivedEvent(SongInfoReceivedEvent.SIR_TRAX_SONG_INFO_RECEIVED, song.id));
                // Re-announce the inventory as each missing name lands, not only once all have: one that never arrives must not hold back the rest.
                if(this._diskInventoryMissingData.delete(song.id))
                {
                    GetEventDispatcher().dispatchEvent(new SongDiskInventoryReceivedEvent(SongDiskInventoryReceivedEvent.SDIR_SONG_DISK_INVENTORY_RECEIVENT_EVENT));
                }

            }
        }
    }

    /**
     * The trax editor's song list, sent again after every save: a saved song keeps its id, so the cached info of a song this client already played or
     * listed (jukebox, disk inventory) is replaced by the saved track, name and length. Before, the old track played until the page was reloaded.
     */
    private onTraxEditorSongsEvent(event: TraxEditorSongsEvent): void
    {
        const parser = event.getParser();

        if(!parser) return;

        for(const song of parser.songs)
        {
            const cached = this.getSongDataEntry(song.id);

            if(!cached) continue;

            if(this.refreshSongEntry(song.id, song.length, song.name, cached.creator, song.data))
            {
                GetEventDispatcher().dispatchEvent(new SongInfoReceivedEvent(SongInfoReceivedEvent.SIR_TRAX_SONG_INFO_RECEIVED, song.id));
            }
        }
    }

    /** Replaces a cached song whose track, name or length changed (its disk id is kept); false when nothing is cached or nothing changed. */
    private refreshSongEntry(songId: number, length: number, name: string, creator: string, songData: string): boolean
    {
        const cached = this.getSongDataEntry(songId);

        if(!cached) return false;
        if((cached.length === length) && (cached.name === name) && (cached.songData === songData)) return false;

        const entry = new SongDataEntry(songId, length, name, creator, songData);

        entry.diskId = cached.diskId;
        this._availableSongs.set(songId, entry);

        return true;
    }

    private onSongDiskInventoryMessage(event: UserSongDisksInventoryMessageEvent): void
    {
        const parser = event.getParser();

        this._songDiskInventory.reset();
        this._diskInventoryMissingData.clear();
        for(let i = 0; i < parser.songDiskCount; i++)
        {
            const diskId = parser.getDiskId(i);
            const songId = parser.getSongId(i);
            this._songDiskInventory.add(diskId, songId);

            if(!this._availableSongs.get(songId))
            {
                this._diskInventoryMissingData.add(songId);
                this.requestSongInfoWithoutSamples(songId);
            }
        }
        // Always announce the refreshed list right away. Waiting for every
        // song's info deadlocked the UI whenever a disk referenced a song the
        // server can no longer resolve (e.g. a deleted composition) — that id
        // never arrives, the missing-data list never drains, and no disks show
        // at all. Names for songs still in flight fill in when their
        // TraxSongInfo lands, which re-dispatches this event.
        GetEventDispatcher().dispatchEvent(new SongDiskInventoryReceivedEvent(SongDiskInventoryReceivedEvent.SDIR_SONG_DISK_INVENTORY_RECEIVENT_EVENT));
    }

    private onTick(): void
    {
        this._timerInstance = undefined;

        if(this._songRequestList.length === 0) return;

        GetCommunication().connection.send(new GetSongInfoMessageComposer(...this._songRequestList));
        this._songRequestList = [];
    }

    // Batches song info requests made within the same second; no timer runs while idle.
    private scheduleSongRequestFlush(): void
    {
        if(this._timerInstance) return;

        this._timerInstance = window.setTimeout(() => this.onTick(), 1000);
    }

    private requestSong(songId: number, arg2: boolean): void
    {
        if(arg2 && (this._requestedSongs.get(songId) === false)) this._requestedSongs.set(songId, true);

        const sentAt = this._songRequestSentAt.get(songId);
        // A request lost on a dropped socket, or a song the server did not answer for, may be asked again later.
        const unanswered = (sentAt !== undefined)
            && ((Date.now() - sentAt) >= MusicController.SONG_REQUEST_RETRY_MS)
            && !this._songRequestList.includes(songId);

        if((this._requestedSongs.get(songId) === undefined) || unanswered)
        {
            this._requestedSongs.set(songId, (arg2 || (this._requestedSongs.get(songId) ?? false)));
            this._songRequestSentAt.set(songId, Date.now());
            this._songRequestList.push(songId);
            this.scheduleSongRequestFlush();
        }
    }

    private areSamplesRequested(songId: number): boolean
    {
        if(!this._requestedSongs.get(songId))
        {
            return false;
        }
        return this._requestedSongs.get(songId) ?? false;
    }

    private processSongEntryForPlaying(songId: number, withSamples: boolean = true): boolean
    {
        const songData = this.getSongDataEntry(songId);
        if(!songData)
        {
            this.addSongInfoRequest(songId);
            return false;
        }
        return true;
    }

    public playSong(songId: number, priority: number, startPos: number = 0, playLength: number = 0, fadeInSeconds: number = 0.5, fadeOutSeconds: number = 0.5): boolean
    {
        if(!this.addSongStartRequest(priority, songId, startPos, playLength, fadeInSeconds, fadeOutSeconds))
        {
            return false;
        }
        if(!this.processSongEntryForPlaying(songId))
        {
            return false;
        }
        if(priority >= this._priorityPlaying)
        {
            this.playSongObject(priority, songId);
        }
        return true;
    }

    private playSongObject(priority: number, songId: number): boolean
    {
        if((((songId === -1) || (priority < 0)) || (priority >= MusicPriorities.PRIORITY_COUNT)))
        {
            return false;
        }
        let stopped = false;
        if(this.stopSongAtPriority(this._priorityPlaying, (priority > MusicPriorities.PRIORITY_ROOM_PLAYLIST)))
        {
            stopped = true;
        }
        const songData = this.getSongDataEntry(songId);
        if(!songData)
        {
            return false;
        }
        if(stopped)
        {
            return true;
        }
        this._musicPlayer?.setVolume(GetSoundManager().traxVolume);
        let startPos = MusicController.SKIP_POSITION_SET;
        let playLength = 0;
        let fadeInSeconds = 0;
        let fadeOutSeconds = 0;

        const songRequestData = this.getSongStartRequest(priority);

        if(songRequestData)
        {
            startPos = songRequestData.startPos;
            playLength = songRequestData.playLength;
            fadeInSeconds = songRequestData.fadeInSeconds;
            fadeOutSeconds = songRequestData.fadeOutSeconds;
        }
        if(startPos >= (songData.length / 1000))
        {
            return false;
        }
        if(startPos <= MusicController.SKIP_POSITION_SET)
        {
            startPos = 0;
        }

        this._previewing = false;
        this._priorityPlaying = priority;
        this._requestNumberPlaying = this.getSongRequestCountAtPriority(priority);
        this._songIdPlaying = songId;
        if(this._priorityPlaying <= MusicController.MAXIMUM_NOTIFY_PRIORITY)
        {
            this.notifySongPlaying(songData);
        }
        this._musicPlayer?.preloadAndPlay(songData.songData, songData.id, startPos, playLength, { fadeInSeconds, fadeOutSeconds, keepPace: (priority === MusicPriorities.PRIORITY_ROOM_PLAYLIST) }).catch(error => OctaneLogger.error('failed to play song ' + songData.id, error));
        if(priority > MusicPriorities.PRIORITY_ROOM_PLAYLIST)
        {
            GetEventDispatcher().dispatchEvent(new NowPlayingEvent(NowPlayingEvent.NPE_USER_PLAY_SONG, priority, songData.id, -1));
        }
        return true;
    }

    private notifySongPlaying(song: SongDataEntry): void
    {
        const notifyThreshold = 8000;
        const timeNow = Date.now();
        if(((song.length >= notifyThreshold) && ((!(this._previousNotifiedSongId === song.id)) || (timeNow > (this._previousNotificationTime + notifyThreshold)))))
        {
            GetEventDispatcher().dispatchEvent(new NotifyPlayedSongEvent(song.name, song.creator));
            this._previousNotifiedSongId = song.id;
            this._previousNotificationTime = timeNow;
        }
    }

    private addSongStartRequest(priority: number, songId: number, startPos: number, playLength: number, fadeInSeconds: number, fadeOutSeconds: number): boolean
    {
        if(((priority < 0) || (priority >= MusicPriorities.PRIORITY_COUNT)))
        {
            return false;
        }
        const songStartRequest = new SongStartRequestData(songId, startPos, playLength, fadeInSeconds, fadeOutSeconds);
        this._songRequestsPerPriority[priority] = songStartRequest;
        this._songRequestCountsPerPriority[priority] = (this._songRequestCountsPerPriority[priority] + 1);
        return true;
    }

    private getSongDataEntry(songId: number): SongDataEntry | undefined
    {
        let entry: SongDataEntry | undefined;
        if(this._availableSongs)
        {
            entry = (this._availableSongs.get(songId));
        }
        return entry;
    }

    private getSongStartRequest(priority: number): SongStartRequestData | undefined
    {
        return this._songRequestsPerPriority[priority];
    }

    /** The highest priority that holds a request. A stopped request leaves an empty slot, not a shorter list. */
    private getTopRequestPriority(): number
    {
        for(let priority = this._songRequestsPerPriority.length - 1; priority >= 0; priority--)
        {
            if(this._songRequestsPerPriority[priority]) return priority;
        }

        return -1;
    }

    private getSongIdRequestedAtPriority(priorityIndex: number): number
    {
        if(priorityIndex < 0 || priorityIndex >= MusicPriorities.PRIORITY_COUNT) return -1;

        if(!this._songRequestsPerPriority[priorityIndex]) return -1;

        return this._songRequestsPerPriority[priorityIndex].songId;
    }

    private getSongRequestCountAtPriority(priority: number): number
    {
        if(((priority < 0) || (priority >= MusicPriorities.PRIORITY_COUNT)))
        {
            return -1;
        }
        return this._songRequestCountsPerPriority[priority];
    }

    private playSongWithHighestPriority(): void
    {
        let songId: number;
        this._priorityPlaying = -1;
        this._songIdPlaying = -1;
        this._requestNumberPlaying = -1;
        const topPriority = this.getTopRequestPriority();
        let priority = topPriority;
        while(priority >= 0)
        {
            songId = this.getSongIdRequestedAtPriority(priority);
            if(((songId >= 0) && (this.playSongObject(priority, songId))))
            {
                return;
            }
            priority--;
        }
    }

    private resetSongStartRequest(priority: number): void
    {
        if(((priority >= 0) && (priority < MusicPriorities.PRIORITY_COUNT)))
        {
            this._songRequestsPerPriority[priority] = undefined;
        }
    }

    private reRequestSongAtPriority(priority: number): void
    {
        this._songRequestCountsPerPriority[priority] = (this._songRequestCountsPerPriority[priority] + 1);
    }

    /** Ends the song of a priority, after its fade-out unless a preview takes over (`immediate`). */
    private stopSongAtPriority(priority: number, immediate: boolean = false): boolean
    {
        if(((priority === this._priorityPlaying) && (this._priorityPlaying >= 0)))
        {
            const songIdAtPriority = this.getSongIdPlayingAtPriority(priority);
            if(songIdAtPriority >= 0)
            {
                this._musicPlayer?.stop(immediate);
                return true;
            }
        }
        return false;
    }

    private onJukeboxInit(event: RoomObjectSoundMachineEvent): void
    {
        if(event.roomId !== this._jukeboxRoomId) this._jukeboxObjectIds.clear();

        this._jukeboxRoomId = event.roomId;
        this._jukeboxObjectIds.add(event.objectId);

        if(this._roomItemPlaylist && (this._jukeboxObjectIds.size > 1)) return;

        this.disposeRoomPlaylist();
        this._roomItemPlaylist = (new JukeboxPlaylistController());
        this._roomItemPlaylist.init();
        GetCommunication().connection.send(new GetNowPlayingMessageComposer());
    }

    private onJukeboxDispose(event: RoomObjectSoundMachineEvent): void
    {
        if(event.roomId !== this._jukeboxRoomId) return;

        this._jukeboxObjectIds.delete(event.objectId);

        if(!this._jukeboxObjectIds.size) this.disposeRoomPlaylist();
    }

    private disposeRoomPlaylist(): void
    {
        if(this._roomItemPlaylist)
        {
            this._roomItemPlaylist.dispose();
            this._roomItemPlaylist = undefined;
        }
    }
}
