import { describe, expect, it } from 'vitest';
import { TraxData } from './TraxData';

describe('TraxData', () =>
{
    it('skips one malformed item and keeps the rest of the song', () =>
    {
        const data = new TraxData('1:12,4;;13,2:2:20,8');

        expect(data.channels.map(channel => channel.items.length)).toEqual([2, 1]);
        expect(data.getSampleIds()).toEqual(expect.arrayContaining([12, 13, 20]));
    });

    it('stops at a channel id without items instead of throwing', () =>
    {
        const data = new TraxData('1:12,4:2');

        expect(data.channels).toHaveLength(1);
    });
});
