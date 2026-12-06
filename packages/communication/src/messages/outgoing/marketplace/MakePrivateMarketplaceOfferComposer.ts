import { IMessageComposer } from '@octane/api';

/** Puts an inventory item on sale for one player alone. The answer is a {@code PrivateMarketplaceOfferResultEvent}. */
export class MakePrivateMarketplaceOfferComposer implements IMessageComposer<ConstructorParameters<typeof MakePrivateMarketplaceOfferComposer>>
{
    private _data: ConstructorParameters<typeof MakePrivateMarketplaceOfferComposer>;

    constructor(itemId: number, price: number, recipientName: string)
    {
        this._data = [ itemId, price, recipientName ];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
