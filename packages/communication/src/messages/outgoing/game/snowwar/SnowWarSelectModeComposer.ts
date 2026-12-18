import { IMessageComposer } from '@octane/api';

/** The lobby leader chooses what the next match is: 0 = teams, 1 = cooperative "Snowman defence". */
export class SnowWarSelectModeComposer implements IMessageComposer<number[]>
{
    private _data: number[] | null;

    constructor(mode: number)
    {
        this._data = [ mode ];
    }

    public getMessageArray(): number[]
    {
        if(this._data === null) throw new Error('SnowWarSelectModeComposer is disposed');

        return this._data;
    }
    public dispose(): void
    {
        this._data = null;
    }
}
