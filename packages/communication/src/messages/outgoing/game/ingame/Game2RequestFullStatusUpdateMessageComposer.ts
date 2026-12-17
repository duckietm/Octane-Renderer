import { IMessageComposer } from '@octane/api';

export class Game2RequestFullStatusUpdateMessageComposer implements IMessageComposer<ConstructorParameters<typeof Game2RequestFullStatusUpdateMessageComposer>>
{
    private _data: ConstructorParameters<typeof Game2RequestFullStatusUpdateMessageComposer> | null;

    constructor(syncCount: number)
    {
        this._data = [ syncCount ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('Game2RequestFullStatusUpdateMessageComposer is disposed');

        return this._data;
    }
}
