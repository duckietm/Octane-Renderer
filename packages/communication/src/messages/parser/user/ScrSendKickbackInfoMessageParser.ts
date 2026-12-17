import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { ScrKickbackData } from './ScrKickbackData';

export class ScrSendKickbackInfoMessageParser implements IMessageParser
{
    private _data: ScrKickbackData | null = null;

    flush(): boolean
    {
        this._data = null;
        return true;
    }
    parse(wrapper: IMessageDataWrapper): boolean
    {
        this._data = new ScrKickbackData(wrapper);
        return true;
    }

    public get data(): ScrKickbackData | null
    {
        return this._data;
    }
}
