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
{} }));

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
        preloadAndPlay: async (_data: string, id: number) =>
        {
            player.current = id;
            played.push(id);
        },
        stop: () =>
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
