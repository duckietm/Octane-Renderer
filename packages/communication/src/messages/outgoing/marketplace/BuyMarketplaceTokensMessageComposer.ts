import { IMessageComposer } from '@octane/api';

export class BuyMarketplaceTokensMessageComposer implements IMessageComposer<ConstructorParameters<typeof BuyMarketplaceTokensMessageComposer>>
{
    private _data: ConstructorParameters<typeof BuyMarketplaceTokensMessageComposer> | null;

    constructor()
    {
        this._data = [];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('BuyMarketplaceTokensMessageComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
