import { IMessageComposer } from '@octane/api';

export class GetMarketplaceOwnOffersMessageComposer implements IMessageComposer<ConstructorParameters<typeof GetMarketplaceOwnOffersMessageComposer>>
{
    private _data: ConstructorParameters<typeof GetMarketplaceOwnOffersMessageComposer> | null;

    constructor()
    {
        this._data = [];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetMarketplaceOwnOffersMessageComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
