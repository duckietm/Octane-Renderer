import { IMessageComposer } from '@octane/api';

export class CatalogStudioExportComposer implements IMessageComposer<ConstructorParameters<typeof CatalogStudioExportComposer>>
{
    private _data: ConstructorParameters<typeof CatalogStudioExportComposer> | null;
    constructor(operationId: string, draftVersionId: number, expectedRevision: number, format: 'SQL')
    {
        this._data = [ operationId, draftVersionId, expectedRevision, format ];
    }
    public dispose(): void
    {
        this._data = null;
    }
    public getMessageArray()
    {
        if(this._data === null) throw new Error('CatalogStudioExportComposer is disposed');

        return this._data;
    }
}
