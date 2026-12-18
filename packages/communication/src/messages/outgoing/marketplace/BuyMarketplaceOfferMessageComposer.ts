import { IMessageComposer } from '@octane/api';

export class BuyMarketplaceOfferMessageComposer implements IMessageComposer<ConstructorParameters<typeof BuyMarketplaceOfferMessageComposer>>
{
    private _data: ConstructorParameters<typeof BuyMarketplaceOfferMessageComposer> | null;

    constructor(offerId: number)
    {
        this._data = [offerId];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('BuyMarketplaceOfferMessageComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
