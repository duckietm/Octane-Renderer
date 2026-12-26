import { TraxChannel } from '../trax/TraxChannel';

/** Seconds of one song unit: AIR's sequencer lays its bars 88000 samples of 44.1 kHz apart. */
export const TRAX_BAR_SECONDS: number = 88000 / 44100;

export interface TraxNote
{
    sampleId: number;
    /** Second of the song the sample starts at. */
    start: number;
    /** Second of the song the sample is cut off at; Infinity lets it ring out. */
    end: number;
}

export interface TraxTimeline
{
    /** The notes of every channel, in playing order. */
    notes: TraxNote[];
    /** Length of the song in seconds. */
    length: number;
}

export const isTraxRest = (sampleId: number): boolean => (sampleId === 0) || (sampleId === -1);

/**
 * Bars a sample takes (AIR TraxSequencer.getSampleBars). An mp3 holds a few hundredths more or less than its bars, so
 * the length is rounded: a sample of 4.05 seconds is two bars, not three.
 */
export const getTraxSampleBars = (seconds: number, cutMode: boolean): number =>
{
    const bars = seconds / 2;

    return Math.max(1, cutMode ? Math.round(bars) : Math.floor(bars + 0.875));
};

/**
 * Lays the notes of a song out in time. A channel plays one sample at a time, so a note ends where the next one
 * starts. An item always takes the length written in the song, whatever its sample measures, so channels stay together.
 */
export const buildTraxTimeline = (channels: readonly TraxChannel[], getDuration: (sampleId: number) => number, cutMode: boolean): TraxTimeline =>
{
    const notes: TraxNote[] = [];
    let songBars = 0;

    for(const channel of channels)
    {
        let previous: TraxNote | null = null;
        let position = 0;

        for(const item of channel.items)
        {
            if(!(item.length > 0)) continue;

            if(isTraxRest(item.id))
            {
                if(cutMode && previous) previous.end = position * TRAX_BAR_SECONDS;
            }
            else
            {
                const bars = getTraxSampleBars(getDuration(item.id), cutMode);
                const repeats = cutMode ? Math.ceil(item.length / bars) : Math.max(1, Math.floor(item.length / bars));

                for(let i = 0; i < repeats; i++)
                {
                    const start = (position + (i * bars)) * TRAX_BAR_SECONDS;

                    if(previous) previous.end = Math.min(previous.end, start);

                    previous = { sampleId: item.id, start, end: Infinity };
                    notes.push(previous);
                }
            }

            position += item.length;
        }

        songBars = Math.max(songBars, position);
    }

    notes.sort((a, b) => a.start - b.start);

    return { notes, length: songBars * TRAX_BAR_SECONDS };
};
