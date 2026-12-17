import { IMessageComposer } from '@octane/api';

export class CatalogAdminPublishComposer implements IMessageComposer<ConstructorParameters<typeof CatalogAdminPublishComposer>>
{
    private _data: ConstructorParameters<typeof CatalogAdminPublishComposer> | null;

    constructor()
    {
        this._data = [];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('CatalogAdminPublishComposer is disposed');

        return this._data;
    }
}
