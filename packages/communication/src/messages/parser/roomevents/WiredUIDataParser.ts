import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { WiredUIData } from './WiredUIData';

/** Wired UI configuration (AIR 56, ours 9486) and show (1271): one `WiredUIData`. */
export class WiredUIDataParser implements IMessageParser
{
    private _data: WiredUIData | null = null;

    public flush(): boolean
    {
        this._data = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._data = WiredUIData.read(wrapper);

        return true;
    }

    /** The window data, null before a parse. */
    public get data(): WiredUIData | null
    {
        return this._data;
    }

    /** False for a type the client has no window for (AIR drops those silently). */
    public get isSupported(): boolean
    {
        if(this._data === null) return false;

        return WiredUIData.isSupportedType(this._data.type);
    }
}
