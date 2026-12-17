import { IMessageComposer } from '@octane/api';

export class SnowWarGetAllTimeFriendsLeaderboardComposer implements IMessageComposer<ConstructorParameters<typeof SnowWarGetAllTimeFriendsLeaderboardComposer>>
{
    private _data: ConstructorParameters<typeof SnowWarGetAllTimeFriendsLeaderboardComposer> | null;

    constructor(gameTypeId: number, startRank: number, direction: number, viewSize: number, windowSize: number)
    {
        this._data = [ gameTypeId, startRank, direction, viewSize, windowSize ];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('SnowWarGetAllTimeFriendsLeaderboardComposer is disposed');

        return this._data;
    }
    public dispose(): void
    {
        this._data = null;
    }
}
