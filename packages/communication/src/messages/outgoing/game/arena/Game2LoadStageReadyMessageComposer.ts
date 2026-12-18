import { IMessageComposer } from '@octane/api';

export class Game2LoadStageReadyMessageComposer implements IMessageComposer<ConstructorParameters<typeof Game2LoadStageReadyMessageComposer>>
{
    private _data: ConstructorParameters<typeof Game2LoadStageReadyMessageComposer> | null;

    constructor(gameId: number)
    {
        this._data = [ gameId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('Game2LoadStageReadyMessageComposer is disposed');

        return this._data;
    }
}
