import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class HotelClosedAndOpensMessageParser implements IMessageParser
{
    private _openHour: number = 0;
    private _openMinute: number = 0;

    public flush(): boolean
    {
        this._openHour = 0;
        this._openMinute = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._openHour = wrapper.readInt();
        this._openMinute = wrapper.readInt();

        return true;
    }

    public get openHour(): number
    {
        return this._openHour;
    }

    public get openMinute(): number
    {
        return this._openMinute;
    }
}
