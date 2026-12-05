import { IMessageComposer } from '@octane/api';

/** Asks for the private marketplace offers made to the user. The answer is a {@code PrivateMarketplaceOffersEvent}. */
export class GetPrivateMarketplaceOffersComposer implements IMessageComposer<ConstructorParameters<typeof GetPrivateMarketplaceOffersComposer>>
{
    private _data: ConstructorParameters<typeof GetPrivateMarketplaceOffersComposer>;

    constructor()
    {
        this._data = [];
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
