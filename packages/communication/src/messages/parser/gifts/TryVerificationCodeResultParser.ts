import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class TryVerificationCodeResultParser implements IMessageParser
{
    private _resultCode: number = -1;
    private _millisecondsToAllowProcessReset: number = -1;

    public flush(): boolean
    {
        this._resultCode = -1;
        this._millisecondsToAllowProcessReset = -1;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._resultCode = wrapper.readInt();
        this._millisecondsToAllowProcessReset = wrapper.readInt();

        return true;
    }

    public get resultCode(): number
    {
        return this._resultCode;
    }

    public get millisToAllowProcessReset(): number
    {
        return this._millisecondsToAllowProcessReset;
    }
}
