import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** Wired UI configuration save result (3596): the UI furni's id and an error code, 0 for success (`wired.ui.error.<code>`). */
export class WiredUIUpdateResultParser implements IMessageParser
{
    public static ERROR_NONE = 0;

    private _furniId: number = 0;
    private _errorCode: number = 0;

    public flush(): boolean
    {
        this._furniId = 0;
        this._errorCode = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._furniId = wrapper.readInt();
        this._errorCode = wrapper.readInt();

        return true;
    }

    public get furniId(): number
    {
        return this._furniId;
    }

    public get errorCode(): number
    {
        return this._errorCode;
    }

    public get success(): boolean
    {
        return (this._errorCode === WiredUIUpdateResultParser.ERROR_NONE);
    }
}
