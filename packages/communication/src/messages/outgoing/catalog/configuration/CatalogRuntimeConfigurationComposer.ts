import { IMessageComposer } from '@octane/api';

export class CatalogRuntimeConfigurationComposer implements IMessageComposer<(number | string)[]>
{
    private _data: (number | string)[] | null;

    constructor(requestId: string)
    {
        this._data = [ 1, requestId ];
    }

    public dispose(): void
    {
        this._data = null;
    }

    public getMessageArray(): (number | string)[]
    {
        if(this._data === null) throw new Error('CatalogRuntimeConfigurationComposer is disposed');

        return this._data;
    }
}
