import { IMessageComposer } from '@octane/api';

export class GetMarketplaceConfigurationMessageComposer implements IMessageComposer<ConstructorParameters<typeof GetMarketplaceConfigurationMessageComposer>>
{
    private _data: ConstructorParameters<typeof GetMarketplaceConfigurationMessageComposer> | null;

    constructor()
    {
        this._data = [];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetMarketplaceConfigurationMessageComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
