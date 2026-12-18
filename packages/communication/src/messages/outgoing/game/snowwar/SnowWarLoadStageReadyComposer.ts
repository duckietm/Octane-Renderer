import { IMessageComposer } from '@octane/api';

export class SnowWarLoadStageReadyComposer implements IMessageComposer<ConstructorParameters<typeof SnowWarLoadStageReadyComposer>>
{
    private _data: ConstructorParameters<typeof SnowWarLoadStageReadyComposer> | null;

    constructor(percentage: number = 100)
    {
        this._data = [ percentage ];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('SnowWarLoadStageReadyComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
