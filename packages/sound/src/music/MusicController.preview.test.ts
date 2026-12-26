import { describe, expect, it, vi } from 'vitest';

vi.mock('@octane/communication', async importOriginal => ({
    ...(await importOriginal<typeof import('@octane/communication')>()),
    GetCommunication: () => ({ connection: { send: vi.fn() } })
}));
vi.mock('@octane/configuration', () => ({ GetConfiguration: () => ({ getValue: () => undefined }) }));
vi.mock('@octane/events', async importOriginal => ({
    ...(await importOriginal<typeof import('@octane/events')>()),
    GetEventDispatcher: () => ({ dispatchEvent: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() })
}));
vi.mock('../GetSoundManager', () => ({ GetSoundManager: () => ({ traxVolume: 1 }) }));
vi.mock('./JukeboxPlaylistController', () => ({ JukeboxPlaylistController: class
{
    public init = vi.fn();
    public dispose = vi.fn();
} }));

import { SongDataEntry } from '../common';
import { MusicController } from './MusicController';
import { MusicPriorities } from './MusicPriorities';

type Internals = {
    _musicPlayer: unknown;
    _availableSongs: Map<number, SongDataEntry>;
    _songRequestsPerPriority: unknown[];
    onTraxSongComplete: (event: { id: number }) => void;
    getTopRequestPriority: () => number;
};

/** A stand-in for MusicPlayer: stop() reports the song it was playing, as the real one does (-1 for a preview). */
const setup = () =>
{
    const controller = new MusicController();
    const internals = controller as unknown as Internals;
    const played: number[] = [];
    const player = {
        current: -1,
        setVolume: vi.fn(),
        preloadSamplesForSong: vi.fn(async () => undefined),
        preloadAndPlay: async (_data: string, id: number, ..._rest: unknown[]) =>
        {
            player.current = id;
            played.push(id);
        },
        stop: (_immediate?: boolean) =>
        {
            const id = player.current;

            player.current = -1;
            internals.onTraxSongComplete({ id });
        }
    };

    internals._musicPlayer = player;

    for(const id of [ 1, 2 ]) internals._availableSongs.set(id, new SongDataEntry(id, 60_000, `song ${ id }`, 'someone', 'data'));

    return { controller, internals, player, played };
};

describe('MusicController with a trax editor preview', () =>
{
    it('plays the room playlist again after a preview, and still plays the next song', async () =>
    {
        const { controller, player, played } = setup();

        controller.playSong(1, MusicPriorities.PRIORITY_ROOM_PLAYLIST);
        expect(played).toEqual([ 1 ]);

        await controller.previewTraxData('preview');
        expect(played).toEqual([ 1, -1 ]);

        // The preview ends: the room's song comes back.
        player.stop();
        expect(played).toEqual([ 1, -1, 1 ]);

        // The next song of the room playlist plays instead of being swallowed.
        controller.playSong(2, MusicPriorities.PRIORITY_ROOM_PLAYLIST);
        expect(played.at(-1)).toBe(2);
    });

    it('plays a new room song that arrives while the preview is still running', async () =>
    {
        const { controller, played } = setup();

        controller.playSong(1, MusicPriorities.PRIORITY_ROOM_PLAYLIST);
        await controller.previewTraxData('preview');

        controller.playSong(2, MusicPriorities.PRIORITY_ROOM_PLAYLIST);
        expect(played.at(-1)).toBe(2);
    });
});

describe('MusicController song fades', () =>
{
    it('hands the fades of a request to the player, and only the room song keeps pace while loading', () =>
    {
        const { controller, player } = setup();
        const play = vi.spyOn(player, 'preloadAndPlay');

        controller.playSong(1, MusicPriorities.PRIORITY_ROOM_PLAYLIST, 4.5, 0, 1, 1);
        expect(play.mock.lastCall?.slice(1)).toEqual([ 1, expect.closeTo(4.5, 1), 0, { fadeInSeconds: 1, fadeOutSeconds: 1, keepPace: true } ]);

        controller.playSong(2, MusicPriorities.PRIORITY_PURCHASE_PREVIEW, 15, 40, 0, 2);
        expect(play.mock.lastCall?.slice(1)).toEqual([ 2, expect.closeTo(15, 1), 40, { fadeInSeconds: 0, fadeOutSeconds: 2, keepPace: false } ]);
    });

    it('cuts the room song off for a preview, and lets it fade when it is stopped', () =>
    {
        const { controller, player } = setup();
        const stop = vi.spyOn(player, 'stop');

        controller.playSong(1, MusicPriorities.PRIORITY_ROOM_PLAYLIST);
        controller.playSong(2, MusicPriorities.PRIORITY_SONG_PLAY);
        expect(stop).toHaveBeenLastCalledWith(true);

        controller.stop(MusicPriorities.PRIORITY_SONG_PLAY);
        expect(stop).toHaveBeenLastCalledWith(false);
    });

    it('loads the samples of the song that follows', () =>
    {
        const { controller, player } = setup();

        controller.addSongInfoRequest(2);

        expect(player.preloadSamplesForSong).toHaveBeenCalledWith('data');
    });
});

describe('MusicController top request priority', () =>
{
    it('is the highest priority that still holds a request, not the length of the list', () =>
    {
        const { controller, internals } = setup();

        controller.playSong(1, MusicPriorities.PRIORITY_ROOM_PLAYLIST);
        controller.stop(MusicPriorities.PRIORITY_PURCHASE_PREVIEW);

        expect(internals._songRequestsPerPriority.length).toBeGreaterThan(1);
        expect(internals.getTopRequestPriority()).toBe(MusicPriorities.PRIORITY_ROOM_PLAYLIST);

        controller.stop(MusicPriorities.PRIORITY_ROOM_PLAYLIST);
        expect(internals.getTopRequestPriority()).toBe(-1);
    });
});

describe('MusicController with several jukeboxes in a room', () =>
{
    it('keeps the playlist until the last one is gone', () =>
    {
        const { controller } = setup();
        const jukebox = controller as unknown as { onJukeboxInit: (event: object) => void; onJukeboxDispose: (event: object) => void };

        jukebox.onJukeboxInit({ roomId: 1, objectId: 10 });

        const playlist = controller.getRoomItemPlaylist();

        jukebox.onJukeboxInit({ roomId: 1, objectId: 11 });
        jukebox.onJukeboxDispose({ roomId: 1, objectId: 10 });
        expect(controller.getRoomItemPlaylist()).toBe(playlist);

        jukebox.onJukeboxDispose({ roomId: 1, objectId: 11 });
        expect(controller.getRoomItemPlaylist()).toBeUndefined();
    });

    it('starts afresh in the next room, whatever order the rooms close in', () =>
    {
        const { controller } = setup();
        const jukebox = controller as unknown as { onJukeboxInit: (event: object) => void; onJukeboxDispose: (event: object) => void };

        jukebox.onJukeboxInit({ roomId: 1, objectId: 10 });

        const playlist = controller.getRoomItemPlaylist();

        jukebox.onJukeboxInit({ roomId: 2, objectId: 10 });
        jukebox.onJukeboxDispose({ roomId: 1, objectId: 10 });

        expect(controller.getRoomItemPlaylist()).toBeDefined();
        expect(controller.getRoomItemPlaylist()).not.toBe(playlist);
    });
});
