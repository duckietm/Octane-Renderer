import { IObjectData } from '@octane/api';
import { RoomObjectUpdateMessage } from './RoomObjectUpdateMessage';

export class ObjectDataUpdateMessage extends RoomObjectUpdateMessage
{
    private _state: number;
    private _data: IObjectData | null;
    private _extra: number | null;

    constructor(state: number, data: IObjectData | null, extra: number | null = null)
    {
        super(null, null);

        this._state = state;
        this._data = data;
        this._extra = extra;
    }

    public get state(): number
    {
        return this._state;
    }

    public get data(): IObjectData | null
    {
        return this._data;
    }

    public get extra(): number | null
    {
        return this._extra;
    }
}
