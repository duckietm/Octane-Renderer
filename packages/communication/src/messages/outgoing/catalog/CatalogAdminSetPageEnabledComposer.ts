import { IMessageComposer } from '@octane/api';

export class CatalogAdminSetPageEnabledComposer implements IMessageComposer<ConstructorParameters<typeof CatalogAdminSetPageEnabledComposer>>
{
    private _data: ConstructorParameters<typeof CatalogAdminSetPageEnabledComposer> | null;

    constructor(pageId: number, enabled: boolean, catalogMode: string = 'NORMAL', draftVersionId: number = 0, expectedRevision: number = 0, lockToken: string = '', summary: string = '', operationId: string = '')
    {
        this._data = [ pageId, enabled, catalogMode, draftVersionId, expectedRevision, lockToken, summary, operationId ];
    }

    dispose(): void
    {
        this._data = null;
    }
    public getMessageArray()
    {
        if(this._data === null) throw new Error('CatalogAdminSetPageEnabledComposer is disposed');

        return this._data;
    }
}
