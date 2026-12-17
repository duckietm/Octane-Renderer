import { IMessageComposer } from '@octane/api';

export class SnowWarGetAllTimeLeaderboardComposer implements IMessageComposer<ConstructorParameters<typeof SnowWarGetAllTimeLeaderboardComposer>>
{
    private _data: ConstructorParameters<typeof SnowWarGetAllTimeLeaderboardComposer> | null;

    constructor(gameTypeId: number, startRank: number, direction: number, viewSize: number, windowSize: number)
    {
        this._data = [ gameTypeId, startRank, direction, viewSize, windowSize ];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('SnowWarGetAllTimeLeaderboardComposer is disposed');

        return this._data;
    }
    public dispose(): void
    {
        this._data = null;
    }
}
