import { IMessageComposer } from '@octane/api';

export class SnowWarSelectArenaComposer implements IMessageComposer<number[]>
{
    private _data: number[] | null;

    constructor(arenaId: number)
    {
        this._data = [ arenaId ];
    }

    public getMessageArray(): number[]
    {
        if(this._data === null) throw new Error('SnowWarSelectArenaComposer is disposed');

        return this._data;
    }
    public dispose(): void
    {
        this._data = null;
    }
}
