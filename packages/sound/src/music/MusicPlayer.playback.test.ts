import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MusicAudio, MusicSample } from './MusicAudio';
import { MusicPlayer } from './MusicPlayer';
import { TRAX_BAR_SECONDS } from './TraxTimeline';

const { completed } = vi.hoisted(() => ({ completed: [] as number[] }));

vi.mock('@octane/events', () => ({
    GetEventDispatcher: () => ({ dispatchEvent: (event: { id: number }) => completed.push(event.id) }),
    SoundManagerEvent: class
    {
        constructor(public type: string, public id: number)
        {}
    }
}));

const DURATIONS: Record<string, number> = { '5': 1.985, '6': 3.97 };
const LEAD = 0.05;

let unlocked = true;
let scheduled: { id: string; when: number; offset: number; until: number }[] = [];
let fades: number[][] = [];

const now = () => Date.now() / 1000;

const createAudio = (): MusicAudio => ({
    load: async (url: string): Promise<MusicSample> => ({
        duration: DURATIONS[url],
        play: () => ({ stop: () => undefined }),
        schedule: (when, offset, until) =>
        {
            scheduled.push({ id: url, when, offset, until });

            return { stop: () => undefined };
        },
        isPlaying: () => false,
        unload: () => undefined
    }),
    stopAll: vi.fn(),
    setVolume: () => undefined,
    getVolume: () => 1,
    get time()
    {
        return now();
    },
    fade: (...args: number[]) => void fades.push(args),
    get unlocked()
    {
        return unlocked;
    },
    unlock: async () => unlocked
});

const near = (value: number) => expect.closeTo(value, 3);

beforeEach(() =>
{
    vi.useFakeTimers();
    vi.setSystemTime(0);
    unlocked = true;
    scheduled = [];
    fades = [];
    completed.length = 0;
});

afterEach(() =>
{
    vi.clearAllTimers();
    vi.useRealTimers();
});

describe('MusicPlayer playback', () =>
{
    it('lays every note on its bar of the audio clock, whatever the timer does', async () =>
    {
        const player = new MusicPlayer('%sample%', createAudio());

        await player.preloadAndPlay('1:5,3:', 1);
        vi.advanceTimersByTime(5000);

        expect(scheduled.map(note => note.when)).toEqual([ near(LEAD), near(LEAD + TRAX_BAR_SECONDS), near(LEAD + (2 * TRAX_BAR_SECONDS)) ]);
        expect(scheduled[0].until).toBeCloseTo(LEAD + TRAX_BAR_SECONDS, 3);
    });

    it('starts inside a sample that is already under way', async () =>
    {
        const player = new MusicPlayer('%sample%', createAudio());

        await player.preloadAndPlay('1:6,2:', 1, 1);

        expect(scheduled).toEqual([ { id: '6', when: near(LEAD), offset: 1, until: near(LEAD - 1 + (2 * TRAX_BAR_SECONDS)) } ]);
    });

    it('reports the song complete at its end, or at the second it was asked to end', async () =>
    {
        const player = new MusicPlayer('%sample%', createAudio());

        await player.preloadAndPlay('1:5,3:', 1);
        vi.advanceTimersByTime(5900);
        expect(completed).toEqual([]);
        vi.advanceTimersByTime(300);
        expect(completed).toEqual([ 1 ]);

        await player.preloadAndPlay('1:5,30:', 2, 15, 17);
        vi.advanceTimersByTime(2000);
        expect(completed).toEqual([ 1, 2 ]);
    });

    it('runs on while the browser holds the sound back, and joins where the room is', async () =>
    {
        unlocked = false;

        const player = new MusicPlayer('%sample%', createAudio());

        await player.preloadAndPlay('1:6,20:', 1, 0, -1, { keepPace: true });
        vi.advanceTimersByTime(5000);
        expect(scheduled).toEqual([]);

        unlocked = true;
        vi.advanceTimersByTime(250);

        expect(scheduled[0].offset).toBeCloseTo(5.25 - (2 * TRAX_BAR_SECONDS), 3);
    });

    it('keeps a preview at its start until it can be heard', async () =>
    {
        unlocked = false;

        const player = new MusicPlayer('%sample%', createAudio());

        await player.preloadAndPlay('1:6,20:', 1);
        vi.advanceTimersByTime(5000);
        unlocked = true;
        vi.advanceTimersByTime(250);

        expect(scheduled[0].offset).toBe(0);
    });
});

describe('MusicPlayer fades', () =>
{
    it('fades in from its start and out towards its end', async () =>
    {
        const player = new MusicPlayer('%sample%', createAudio());

        await player.preloadAndPlay('1:5,30:', 1, 0, 10, { fadeInSeconds: 1, fadeOutSeconds: 2 });
        expect(fades).toEqual([ [ 0, 1, near(LEAD), near(1 + LEAD) ] ]);

        vi.advanceTimersByTime(6000);
        expect(fades).toHaveLength(2);
        expect(fades[1]).toEqual([ 1, 0, near(8 + LEAD), near(10 + LEAD) ]);
    });

    it('is complete only once a stopped song has faded', async () =>
    {
        const player = new MusicPlayer('%sample%', createAudio());

        await player.preloadAndPlay('1:5,30:', 1, 0, -1, { fadeOutSeconds: 1 });
        vi.advanceTimersByTime(3000);
        player.stop();
        player.stop();

        expect(fades.at(-1)).toEqual([ 1, 0, 3, 4 ]);
        expect(completed).toEqual([]);

        vi.advanceTimersByTime(1000);
        expect(completed).toEqual([ 1 ]);
    });

    it('ends at once when a preview takes over', async () =>
    {
        const player = new MusicPlayer('%sample%', createAudio());

        await player.preloadAndPlay('1:5,30:', 1, 0, -1, { fadeOutSeconds: 1 });
        player.stop(true);

        expect(completed).toEqual([ 1 ]);
    });
});
