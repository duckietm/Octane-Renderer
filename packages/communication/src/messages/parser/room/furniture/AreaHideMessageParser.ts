import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { AreaHideMessageData } from '../engine';

export class AreaHideMessageParser implements IMessageParser
{
    private _areaData: AreaHideMessageData | null = null;

    public flush(): boolean
    {
        this._areaData = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._areaData = new AreaHideMessageData(wrapper);

        return true;
    }

    public get areaData(): AreaHideMessageData | null
    {
        return this._areaData;
    }
}
