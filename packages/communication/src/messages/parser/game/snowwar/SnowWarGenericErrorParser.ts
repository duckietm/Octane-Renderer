import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class SnowWarGenericErrorParser implements IMessageParser
{
    private _errorCode: number = -1;

    public flush(): boolean
    {
        this._errorCode = -1;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._errorCode = wrapper.readInt();

        return true;
    }

    public get errorCode(): number
    {
        return this._errorCode;
    }
}
