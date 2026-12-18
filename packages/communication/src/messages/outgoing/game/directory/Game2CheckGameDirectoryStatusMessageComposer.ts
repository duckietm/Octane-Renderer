import { IMessageComposer } from '@octane/api';

export class Game2CheckGameDirectoryStatusMessageComposer implements IMessageComposer<ConstructorParameters<typeof Game2CheckGameDirectoryStatusMessageComposer>>
{
    private _data: ConstructorParameters<typeof Game2CheckGameDirectoryStatusMessageComposer> | null;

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
        if(this._data === null) throw new Error('Game2CheckGameDirectoryStatusMessageComposer is disposed');

        return this._data;
    }
}
