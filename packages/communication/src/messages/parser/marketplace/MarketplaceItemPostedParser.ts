import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class MarketplaceMakeOfferResultParser implements IMessageParser
{
    private _result: number = 0;

    public flush(): boolean
    {
        this._result = 0;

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
