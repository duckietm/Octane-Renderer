import { IMessageComposer } from '@octane/api';

export class GetGameListMessageComposer implements IMessageComposer<ConstructorParameters<typeof GetGameListMessageComposer>>
{
    private _data: ConstructorParameters<typeof GetGameListMessageComposer> | null;

    constructor()
    {
        this._data = [ ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetGameListMessageComposer is disposed');

        return this._data;
    }
}
