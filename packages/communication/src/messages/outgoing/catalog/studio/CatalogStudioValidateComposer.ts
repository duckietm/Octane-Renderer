import { IMessageComposer } from '@octane/api';

export class CatalogStudioValidateComposer implements IMessageComposer<ConstructorParameters<typeof CatalogStudioValidateComposer>>
{
    private _data: ConstructorParameters<typeof CatalogStudioValidateComposer> | null;
    constructor(operationId: string, draftVersionId: number, expectedRevision: number)
    {
        this._data = [ operationId, draftVersionId, expectedRevision ];
    }
    public dispose(): void
    {
        this._data = null;
    }
    public getMessageArray()
    {
        if(this._data === null) throw new Error('CatalogStudioValidateComposer is disposed');

        return this._data;
    }
}
