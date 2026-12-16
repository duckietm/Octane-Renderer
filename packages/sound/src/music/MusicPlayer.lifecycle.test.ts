import { afterEach, describe, expect, it, vi } from 'vitest';
import { MusicPlayer } from './MusicPlayer';

const { dispatched } = vi.hoisted(() => ({ dispatched: [] as unknown[] }));

vi.mock('@octane/events', () => ({
    GetEventDispatcher: () => ({ dispatchEvent: (event: unknown) => dispatched.push(event) }),
    SoundManagerEvent: class
    {
        constructor(public type: string, public id: number)
        {}
    }
}));

const deferred = () =>
{
    let resolve: () => void;
    const promise = new Promise<void>(done =>
    {
        resolve = done;
    });

    return { promise, resolve: () => resolve() };
};

afterEach(() => vi.useRealTimers());

describe('MusicPlayer playback lifetime', () =>
{
    it.each([ 'preload', 'unlockAudio' ])('does not restart a stopped song once %s completes', async stage =>
    {
        vi.useFakeTimers();

        const player = new MusicPlayer('');
        const gate = deferred();
        const tick = vi.fn();

        Object.assign(player, {
            preload: () => (stage === 'preload' ? gate.promise : Promise.resolve()),
            unlockAudio: () => (stage === 'unlockAudio' ? gate.promise : Promise.resolve()),
            tick
        });

        const playing = player.play('1:1,1:', 1);

        await Promise.resolve();
        player.stop();
        gate.resolve();
        await playing;

        expect(tick).not.toHaveBeenCalled();
        expect(vi.getTimerCount()).toBe(0);
    });
});

describe('MusicPlayer dispose', () =>
{
    it('stops the ticker without reporting the song complete', () =>
    {
        vi.useFakeTimers();

        const player = new MusicPlayer('');
        const tick = vi.fn();
        const stop = vi.spyOn(player, 'stop');

        Object.assign(player, { tick, _tickerInterval: window.setInterval(() => tick(), 1000), _isPlaying: true });

        player.dispose();
        vi.advanceTimersByTime(5000);

        expect(tick).not.toHaveBeenCalled();
        expect(stop).not.toHaveBeenCalled();
    });
});

describe('MusicPlayer song requests', () =>
{
    it('reports the requested song when it is stopped while its samples load', async () =>
    {
        const player = new MusicPlayer('');
        const gate = deferred();

        Object.assign(player, { preloadSamplesForSong: () => gate.promise, _currentSongId: 4 });
        dispatched.length = 0;

        const playing = player.preloadAndPlay('1:1,1:', 9);

        player.stop();
        gate.resolve();
        await playing;

        expect(dispatched).toEqual([ expect.objectContaining({ id: 9 }) ]);
    });

    it('plays only the last of two samples clicked while loading', async () =>
    {
        const first = deferred();
        const voices: number[] = [];
        const player = new MusicPlayer('');

        Object.assign(player, {
            getSample: async (id: number) =>
            {
                if(id === 1) await first.promise;

                return { play: () => (voices.push(id), { stop: () => undefined }) };
            },
            unlockAudio: () => Promise.resolve()
        });

        const one = player.playSampleOnce(1);
        const two = player.playSampleOnce(2);

        first.resolve();
        await Promise.all([ one, two ]);

        expect(voices).toEqual([ 2 ]);
    });
});
