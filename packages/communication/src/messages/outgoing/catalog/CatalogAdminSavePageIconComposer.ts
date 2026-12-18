import { IMessageComposer } from '@octane/api';

export class CatalogAdminSavePageIconComposer implements IMessageComposer<ConstructorParameters<typeof CatalogAdminSavePageIconComposer>>
{
    private _data: ConstructorParameters<typeof CatalogAdminSavePageIconComposer> | null;

    constructor(
        pageId: number,
        iconId: number,
        catalogType: string = 'NORMAL',
        draftVersionId: number = 0,
        expectedRevision: number = 0,
        lockToken: string = '',
        summary: string = '',
        operationId: string = '')
    {
        this._data = [ pageId, iconId, catalogType, draftVersionId, expectedRevision, lockToken, summary, operationId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('CatalogAdminSavePageIconComposer is disposed');

        return this._data;
    }
}
