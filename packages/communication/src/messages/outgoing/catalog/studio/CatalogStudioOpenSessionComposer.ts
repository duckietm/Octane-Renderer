import { IMessageComposer } from '@octane/api';

export class CatalogStudioOpenSessionComposer implements IMessageComposer<ConstructorParameters<typeof CatalogStudioOpenSessionComposer>>
{
    private _data: ConstructorParameters<typeof CatalogStudioOpenSessionComposer> | null;
    constructor()
    {
        this._data = [];
    }
    public dispose(): void
    {
        this._data = null;
    }
    public getMessageArray()
    {
        if(this._data === null) throw new Error('CatalogStudioOpenSessionComposer is disposed');

        return this._data;
    }
}
