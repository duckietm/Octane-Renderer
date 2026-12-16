import { describe, expect, it, vi } from 'vitest';

vi.mock('@octane/communication', () => ({ GetCommunication: vi.fn() }));
vi.mock('@octane/configuration', () => ({ GetConfiguration: vi.fn() }));
vi.mock('@octane/events', () => ({ GetEventDispatcher: vi.fn() }));
vi.mock('../GetSoundManager', () => ({ GetSoundManager: vi.fn() }));
vi.mock('./JukeboxPlaylistController', () => ({ JukeboxPlaylistController: class
{} }));

import { MusicController } from './MusicController';
import { MusicPriorities } from './MusicPriorities';

describe('MusicController request counts', () =>
{
    it('counts from 0 at every priority, so the first song at a priority can be matched when it ends', () =>
    {
        const controller = new MusicController();
        const counts = (controller as unknown as { _songRequestCountsPerPriority: number[] })._songRequestCountsPerPriority;

        expect(counts).toEqual(new Array(MusicPriorities.PRIORITY_COUNT).fill(0));

        (controller as unknown as { addSongStartRequest: (...args: number[]) => boolean }).addSongStartRequest(0, 5, 0, -1, 0, 0);

        expect(counts[0]).toBe(1);
    });

    it('asks again for a song whose info never came, but not while the first request may still be answered', () =>
    {
        const now = vi.spyOn(Date, 'now').mockReturnValue(1_000);
        const controller = new MusicController();
        const internals = controller as unknown as {
            _songRequestList: number[];
            scheduleSongRequestFlush: () => void;
            requestSong: (songId: number, withSamples: boolean) => void;
        };
        internals.scheduleSongRequestFlush = () => undefined;

        internals.requestSong(7, false);
        internals._songRequestList = [];

        now.mockReturnValue(1_000 + MusicController.SONG_REQUEST_RETRY_MS - 1);
        internals.requestSong(7, false);
        expect(internals._songRequestList).toEqual([]);

        now.mockReturnValue(1_000 + MusicController.SONG_REQUEST_RETRY_MS);
        internals.requestSong(7, false);
        expect(internals._songRequestList).toEqual([ 7 ]);

        now.mockRestore();
    });
});
