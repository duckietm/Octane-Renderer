import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class HabboGroupJoinFailedMessageParser implements IMessageParser
{
    public static readonly INSUFFICIENT_SUBSCRIPTION_LEVEL: number = 4;

    private _reason: number = -1;

    public flush(): boolean
    {
        this._reason = -1;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._reason = wrapper.readInt();

        return true;
    }

    public get reason(): number
    {
        return this._reason;
    }
}
