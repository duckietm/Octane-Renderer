import { IMessageComposer } from '@octane/api';

export class Game2ExitGameMessageComposer implements IMessageComposer<ConstructorParameters<typeof Game2ExitGameMessageComposer>>
{
    private _data: ConstructorParameters<typeof Game2ExitGameMessageComposer> | null;

    constructor(exitToRoomBeforeGame = true)
    {
        this._data = [ exitToRoomBeforeGame ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('Game2ExitGameMessageComposer is disposed');

        return this._data;
    }
}
