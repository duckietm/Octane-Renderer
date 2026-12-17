import { IMessageComposer } from '@octane/api';

export class CatalogAdminLoadOfferComposer implements IMessageComposer<ConstructorParameters<typeof CatalogAdminLoadOfferComposer>>
{
    private _data: ConstructorParameters<typeof CatalogAdminLoadOfferComposer> | null;

    constructor(offerId: number, catalogMode: string = 'NORMAL', draftVersionId: number = 0, expectedRevision: number = 0)
    {
        this._data = [ offerId, catalogMode, draftVersionId, expectedRevision ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('CatalogAdminLoadOfferComposer is disposed');

        return this._data;
    }
}
