import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** The answer to a private marketplace offer: one of the result codes below. */
export class PrivateMarketplaceOfferResultParser implements IMessageParser
{
    public static OK = 0;
    public static DISABLED = 1;
    public static NO_SUCH_USER = 2;
    public static NOT_ALLOWED = 3;
    public static NOT_SELLABLE = 4;
    public static BAD_PRICE = 5;
    public static FAILED = 6;

    private _result = -1;

    public flush(): boolean
    {
        this._result = -1;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._result = wrapper.readInt();

        return true;
    }

    public get result(): number
    {
        return this._result;
    }
}
