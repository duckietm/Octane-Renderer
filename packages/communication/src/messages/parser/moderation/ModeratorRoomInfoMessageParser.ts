import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { RoomModerationData } from './RoomModerationData';

export class ModeratorRoomInfoMessageParser implements IMessageParser
{
    private _data: RoomModerationData | null = null;

    public flush(): boolean
    {
        this._data = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._data = new RoomModerationData(wrapper);

        return true;
    }

    public get data(): RoomModerationData | null
    {
        return this._data;
    }
}
