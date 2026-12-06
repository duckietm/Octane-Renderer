import { describe, expect, it } from 'vitest';
import { NameChangeBoughtParser } from './NameChangeBoughtParser';
import { NameChangeOfferParser } from './NameChangeOfferParser';

const wrapper = (values: (number | boolean)[]) =>
{
    const queue = [ ...values ];

    return {
        readInt: () => queue.shift() as number,
        readBoolean: () => queue.shift() as boolean
    } as never;
};

describe('paid name change parsers', () =>
{
    it('reads the offer', () =>
    {
        const parser = new NameChangeOfferParser();

        parser.parse(wrapper([ 50, 3, false ]));

        expect([ parser.credits, parser.daysLeft, parser.allowed ]).toEqual([ 50, 3, false ]);
    });

    it('reads the purchase answer', () =>
    {
        const parser = new NameChangeBoughtParser();

        parser.parse(wrapper([ NameChangeBoughtParser.COOLDOWN ]));

        expect(parser.result).toBe(2);
    });
});
