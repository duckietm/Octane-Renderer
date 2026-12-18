import { IMessageComposer } from '@octane/api';

export class RedeemMarketplaceOfferCreditsMessageComposer implements IMessageComposer<ConstructorParameters<typeof RedeemMarketplaceOfferCreditsMessageComposer>>
{
    private _data: ConstructorParameters<typeof RedeemMarketplaceOfferCreditsMessageComposer> | null;

    constructor()
    {
        this._data = [];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('RedeemMarketplaceOfferCreditsMessageComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
