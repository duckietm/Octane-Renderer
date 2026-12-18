import { IMessageComposer } from '@octane/api';

export class SnowWarThrowAtPlayerComposer implements IMessageComposer<ConstructorParameters<typeof SnowWarThrowAtPlayerComposer>>
{
    private _data: ConstructorParameters<typeof SnowWarThrowAtPlayerComposer> | null;

    constructor(targetObjectId: number, trajectory: number, turn: number = 0, subturn: number = 0)
    {
        this._data = [ targetObjectId, trajectory, turn, subturn ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('SnowWarThrowAtPlayerComposer is disposed');

        return this._data;
    }
}
