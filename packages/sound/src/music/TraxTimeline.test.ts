import { describe, expect, it } from 'vitest';
import { TraxData } from '../trax/TraxData';
import { TRAX_BAR_SECONDS, buildTraxTimeline, getTraxSampleBars } from './TraxTimeline';

const DURATIONS: Record<number, number> = { 1: 1.985, 2: 4.049, 4: 7.967 };
const timeline = (song: string, cutMode: boolean = false) => buildTraxTimeline(new TraxData(song).channels, id => DURATIONS[id] ?? 0, cutMode);
const starts = (song: string, cutMode?: boolean) => timeline(song, cutMode).notes.map(note => [ note.sampleId, Math.round(note.start / TRAX_BAR_SECONDS), Math.round(note.end / TRAX_BAR_SECONDS) ]);

describe('trax sample length', () =>
{
    it.each([ [ 1.985, 1 ], [ 2.064, 1 ], [ 3.97, 2 ], [ 4.049, 2 ], [ 5.982, 3 ], [ 7.967, 4 ], [ 8.046, 4 ], [ 16.039, 8 ] ])('counts a sample of %s seconds as %s bars', (seconds, bars) =>
    {
        expect(getTraxSampleBars(seconds, false)).toBe(bars);
        expect(getTraxSampleBars(seconds, true)).toBe(bars);
    });
});

describe('trax timeline', () =>
{
    it('repeats a sample over the length of its item, and a rest keeps its place', () =>
    {
        expect(starts('1:2,4;0,2;1,1:')).toEqual([ [ 2, 0, 2 ], [ 2, 2, 6 ], [ 1, 6, Infinity ] ]);
    });

    it('keeps two channels together when a sample is a little longer than its bars', () =>
    {
        expect(starts('1:2,2;1,1:2:1,2;1,1:').filter(note => note[1] === 2)).toHaveLength(2);
    });

    it('cuts a note at a rest in cut mode, and starts one that does not fit whole', () =>
    {
        expect(starts('1:4,2;0,2;1,1:', true)).toEqual([ [ 4, 0, 2 ], [ 1, 4, Infinity ] ]);
        expect(starts('1:2,3:', true)).toEqual([ [ 2, 0, 2 ], [ 2, 2, Infinity ] ]);
    });

    it('is as long as its longest channel', () =>
    {
        expect(timeline('1:1,3:2:0,8:').length).toBeCloseTo(8 * TRAX_BAR_SECONDS);
    });
});
