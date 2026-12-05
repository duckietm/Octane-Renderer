import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** A private marketplace offer as its recipient sees it; the price includes the commission. */
export interface PrivateMarketplaceOfferData
{
    offerId: number;
    price: number;
    furniType: number;
    spriteId: number;
    sellerName: string;
    minutesLeft: number;
}

/** The open private marketplace offers made to the user, newest first. */
export class PrivateMarketplaceOffersParser implements IMessageParser
{
    private _offers: PrivateMarketplaceOfferData[] = [];

    public flush(): boolean
    {
        this._offers = [];
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const count = wrapper.readInt();

        for(let i = 0; i < count; i++)
        {
            this._offers.push({
                offerId: wrapper.readInt(),
                price: wrapper.readInt(),
                furniType: wrapper.readInt(),
                spriteId: wrapper.readInt(),
                sellerName: wrapper.readString(),
                minutesLeft: wrapper.readInt()
            });
        }

        return true;
    }

    public get offers(): PrivateMarketplaceOfferData[]
    {
        return this._offers;
    }
}
