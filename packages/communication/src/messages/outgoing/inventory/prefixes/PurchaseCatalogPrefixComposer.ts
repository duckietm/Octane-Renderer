import { IMessageComposer } from '@octane/api';

export class PurchaseCatalogPrefixComposer implements IMessageComposer<ConstructorParameters<typeof PurchaseCatalogPrefixComposer>>
{
    private _data: ConstructorParameters<typeof PurchaseCatalogPrefixComposer> | null;

    constructor(prefixId: number)
    {
        this._data = [ prefixId ];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('PurchaseCatalogPrefixComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
