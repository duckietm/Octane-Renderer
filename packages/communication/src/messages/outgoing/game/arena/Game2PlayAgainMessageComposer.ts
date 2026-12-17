import { IMessageComposer } from '@octane/api';

export class Game2PlayAgainMessageComposer implements IMessageComposer<ConstructorParameters<typeof Game2PlayAgainMessageComposer>>
{
    private _data: ConstructorParameters<typeof Game2PlayAgainMessageComposer> | null;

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
        if(this._data === null) throw new Error('Game2PlayAgainMessageComposer is disposed');

        return this._data;
    }
}
