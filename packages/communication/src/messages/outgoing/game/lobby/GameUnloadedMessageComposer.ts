import { IMessageComposer } from '@octane/api';

export class GameUnloadedMessageComposer implements IMessageComposer<ConstructorParameters<typeof GameUnloadedMessageComposer>>
{
    private _data: ConstructorParameters<typeof GameUnloadedMessageComposer> | null;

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
        if(this._data === null) throw new Error('GameUnloadedMessageComposer is disposed');

        return this._data;
    }
}
