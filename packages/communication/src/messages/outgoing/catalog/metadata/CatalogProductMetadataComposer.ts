import { IMessageComposer } from '@octane/api';

export class CatalogProductMetadataComposer implements IMessageComposer<(number | string)[]>
{
    private _data: (number | string)[] | null;

    constructor(requestId: string, pageId: number, catalogMode: string)
    {
        this._data = [ 1, requestId, pageId, catalogMode ];
    }

    public dispose(): void
    {
        this._data = null;
    }

    public getMessageArray(): (number | string)[]
    {
        if(this._data === null) throw new Error('CatalogProductMetadataComposer is disposed');

        return this._data;
    }
}
