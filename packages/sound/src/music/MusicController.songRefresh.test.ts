import { describe, expect, it, vi } from 'vitest';

const dispatched = vi.hoisted(() => [] as unknown[]);

vi.mock('@octane/communication', () => ({ GetCommunication: vi.fn() }));
vi.mock('@octane/configuration', () => ({ GetConfiguration: vi.fn() }));
vi.mock('@octane/events', () => ({
    GetEventDispatcher: () => ({ dispatchEvent: (event: unknown) => dispatched.push(event) }),
    SongInfoReceivedEvent: class
    {
        public static SIR_TRAX_SONG_INFO_RECEIVED = 'SIR';
        constructor(public type: string, public id: number)
        {}
    }
}));
vi.mock('../GetSoundManager', () => ({ GetSoundManager: vi.fn() }));
vi.mock('./JukeboxPlaylistController', () => ({ JukeboxPlaylistController: class
{} }));

import { SongDataEntry } from '../common';
import { MusicController } from './MusicController';

type Internals = {
    _availableSongs: Map<number, SongDataEntry>;
    onTraxEditorSongsEvent: (event: unknown) => void;
    onTraxSongInfoMessageEvent: (event: unknown) => void;
};

const cachedController = () =>
{
    const controller = new MusicController();
    const internals = controller as unknown as Internals;
    const entry = new SongDataEntry(7, 30, 'Old', 'maker', 'old-track');

    entry.diskId = 99;
    internals._availableSongs.set(7, entry);

    return { controller, internals };
};

describe('MusicController cached song info', () =>
{
    it('takes the saved track, name and length of an edited song from the trax editor list, keeping its disk', () =>
    {
        const { controller, internals } = cachedController();

        dispatched.length = 0;
        internals.onTraxEditorSongsEvent({ getParser: () => ({ songs: [ { id: 7, name: 'New', data: 'new-track', length: 45 }, { id: 8, name: 'Other', data: 'x', length: 1 } ] }) });

        const info = controller.getSongInfo(7) as SongDataEntry;

        expect(info).toMatchObject({ name: 'New', songData: 'new-track', length: 45, creator: 'maker' });
        expect(info.diskId).toBe(99);
        expect(controller.getSongInfo(8)).toBeUndefined();
        expect(dispatched).toHaveLength(1);
    });

    it('replaces a cached song when new info for it arrives, and leaves an unchanged one alone', () =>
    {
        const { controller, internals } = cachedController();
        const before = controller.getSongInfo(7);

        dispatched.length = 0;
        internals.onTraxSongInfoMessageEvent({ getParser: () => ({ songs: [ { id: 7, length: 30, name: 'Old', creator: 'maker', data: 'old-track' } ] }) });
        expect(controller.getSongInfo(7)).toBe(before);
        expect(dispatched).toHaveLength(0);

        internals.onTraxSongInfoMessageEvent({ getParser: () => ({ songs: [ { id: 7, length: 31, name: 'Old', creator: 'maker', data: 'edited' } ] }) });
        expect(controller.getSongInfo(7)).toMatchObject({ songData: 'edited', length: 31 });
        expect(dispatched).toHaveLength(1);
    });
});
