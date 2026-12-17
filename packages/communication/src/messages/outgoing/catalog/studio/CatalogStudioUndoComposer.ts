import { IMessageComposer } from '@octane/api';

export class CatalogStudioUndoComposer implements IMessageComposer<ConstructorParameters<typeof CatalogStudioUndoComposer>>
{
    private _data: ConstructorParameters<typeof CatalogStudioUndoComposer> | null;
    constructor(operationId: string, draftVersionId: number, expectedRevision: number, groupId: number)
    {
        this._data = [ operationId, draftVersionId, expectedRevision, groupId ];
    }
    public dispose(): void
    {
        this._data = null;
    }
    public getMessageArray()
    {
        if(this._data === null) throw new Error('CatalogStudioUndoComposer is disposed');

        return this._data;
    }
}
