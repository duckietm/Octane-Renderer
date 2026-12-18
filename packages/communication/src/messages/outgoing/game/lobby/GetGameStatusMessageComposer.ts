import { IMessageComposer } from '@octane/api';

export class GetGameStatusMessageComposer implements IMessageComposer<ConstructorParameters<typeof GetGameStatusMessageComposer>>
{
    private _data: ConstructorParameters<typeof GetGameStatusMessageComposer> | null;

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
        if(this._data === null) throw new Error('GetGameStatusMessageComposer is disposed');

        return this._data;
    }
}
