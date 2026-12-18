import { IMessageComposer } from '@octane/api';

export class CatalogAdminMoveOfferComposer implements IMessageComposer<ConstructorParameters<typeof CatalogAdminMoveOfferComposer>>
{
    private _data: ConstructorParameters<typeof CatalogAdminMoveOfferComposer> | null;

    constructor(
        offerId: number,
        orderNumber: number,
        catalogMode: string = 'NORMAL',
        draftVersionId: number = 0,
        expectedRevision: number = 0,
        lockToken: string = '',
        summary: string = '',
        operationId: string = '')
    {
        this._data = [ offerId, orderNumber, catalogMode, draftVersionId, expectedRevision, lockToken, summary, operationId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('CatalogAdminMoveOfferComposer is disposed');

        return this._data;
    }
}
