import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { GuestRoomSearchResultData } from './utils';

export class GuestRoomSearchResultMessageParser implements IMessageParser
{
    _data: GuestRoomSearchResultData | null = null;

    public flush(): boolean
    {

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._data = new GuestRoomSearchResultData(wrapper);

        return true;
    }

    public get data(): GuestRoomSearchResultData | null
    {
        return this._data;
    }
}
