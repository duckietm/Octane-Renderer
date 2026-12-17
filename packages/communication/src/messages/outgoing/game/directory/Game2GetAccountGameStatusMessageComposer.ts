import { IMessageComposer } from '@octane/api';

export class Game2GetAccountGameStatusMessageComposer implements IMessageComposer<ConstructorParameters<typeof Game2GetAccountGameStatusMessageComposer>>
{
    private _data: ConstructorParameters<typeof Game2GetAccountGameStatusMessageComposer> | null;

    constructor(gameTypeId: number)
    {
        this._data = [ gameTypeId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('Game2GetAccountGameStatusMessageComposer is disposed');

        return this._data;
    }
}
