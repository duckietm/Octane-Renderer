import { describe, expect, it, vi } from 'vitest';

vi.mock('@octane/communication', () => ({ GetCommunication: vi.fn() }));
vi.mock('@octane/configuration', () => ({ GetConfiguration: vi.fn() }));
vi.mock('@octane/events', () => ({ GetEventDispatcher: vi.fn() }));
vi.mock('../GetSoundManager', () => ({ GetSoundManager: vi.fn() }));
vi.mock('./JukeboxPlaylistController', () => ({ JukeboxPlaylistController: class
{} }));

import { MusicController } from './MusicController';

// Before anything played, song 1 counted as the song playing, so a completion of song 1 was taken as the current
// song ending.
describe('MusicController before any song played', () =>
{
    it('has no song playing at the idle priority', () =>
    {
        expect(new MusicController().getSongIdPlayingAtPriority(-1)).toBe(-1);
    });
});
