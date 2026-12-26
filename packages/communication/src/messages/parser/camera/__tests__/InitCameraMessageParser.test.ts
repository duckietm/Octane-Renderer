import { describe, expect, it } from 'vitest';
import { InitCameraMessageParser } from '../InitCameraMessageParser';

const wrapper = (values: number[]) =>
{
    const queue = [ ...values ];

    return {
        readInt: () => queue.shift(),
        get bytesAvailable()
        {
            return (queue.length > 0);
        }
    } as never;
};

describe('InitCameraMessageParser', () =>
{
    it('reads the prices with their currencies', () =>
    {
        const parser = new InitCameraMessageParser();

        parser.parse(wrapper([ 2, 3, 10, 5, 105 ]));

        expect([ parser.creditPrice, parser.ducketPrice, parser.publishDucketPrice ]).toEqual([ 2, 3, 10 ]);
        expect([ parser.purchaseCurrency, parser.publishCurrency ]).toEqual([ 5, 105 ]);
    });

    it('takes duckets when the server names no currency', () =>
    {
        const parser = new InitCameraMessageParser();

        parser.parse(wrapper([ 2, 3, 10 ]));

        expect([ parser.publishDucketPrice, parser.purchaseCurrency, parser.publishCurrency ]).toEqual([ 10, 0, 0 ]);
    });
});
