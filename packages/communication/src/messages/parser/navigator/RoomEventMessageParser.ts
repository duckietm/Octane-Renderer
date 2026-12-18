import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { RoomEventData } from './utils';

export class RoomEventMessageParser implements IMessageParser
{
    private _data: RoomEventData | null = null;

    flush(): boolean
    {
        return true;
    }

    parse(wrapper: IMessageDataWrapper): boolean
    {
        this._data = new RoomEventData(wrapper);
        return true;
    }

    public get data(): RoomEventData | null
    {
        return this._data;
    }
}
