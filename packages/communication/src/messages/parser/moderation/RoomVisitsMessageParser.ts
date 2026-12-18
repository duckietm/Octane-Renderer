import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { RoomVisitsData } from './RoomVisitsData';

export class RoomVisitsMessageParser implements IMessageParser
{
    private _data: RoomVisitsData | null = null;

    public flush(): boolean
    {
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        this._data = new RoomVisitsData(wrapper);
        return true;
    }

    public get data(): RoomVisitsData | null
    {
        return this._data;
    }
}
