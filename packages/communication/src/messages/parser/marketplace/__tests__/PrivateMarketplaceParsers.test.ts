import { describe, expect, it } from 'vitest';
import { PrivateMarketplaceOfferResultParser } from '../PrivateMarketplaceOfferResultParser';
import { PrivateMarketplaceOffersParser } from '../PrivateMarketplaceOffersParser';

const wrapper = (values: (number | string)[]) =>
{
    const queue = [ ...values ];

    return {
        readInt: () => queue.shift() as number,
        readString: () => queue.shift() as string
    } as never;
};

describe('private marketplace parsers', () =>
{
    it('reads the offers', () =>
    {
        const parser = new PrivateMarketplaceOffersParser();

        parser.parse(wrapper([ 2, 11, 101, 1, 40, 'Seller', 90, 12, 6, 2, 41, 'Other', 1 ]));

        expect(parser.offers).toEqual([
            { offerId: 11, price: 101, furniType: 1, spriteId: 40, sellerName: 'Seller', minutesLeft: 90 },
            { offerId: 12, price: 6, furniType: 2, spriteId: 41, sellerName: 'Other', minutesLeft: 1 }
        ]);

        parser.flush();
        expect(parser.offers).toEqual([]);
    });

    it('reads the offer result', () =>
    {
        const parser = new PrivateMarketplaceOfferResultParser();

        parser.parse(wrapper([ PrivateMarketplaceOfferResultParser.NOT_ALLOWED ]));

        expect(parser.result).toBe(3);
    });
});
