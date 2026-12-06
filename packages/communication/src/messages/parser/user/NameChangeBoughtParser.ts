import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** The answer to buying a name change: a result code (0 bought, see the constants for the rest). */
export class NameChangeBoughtParser implements IMessageParser
{
    public static readonly OK = 0;
    public static readonly DISABLED = 1;
    public static readonly COOLDOWN = 2;
    public static readonly NOT_ENOUGH_CREDITS = 3;
    public static readonly ALREADY_ALLOWED = 4;
    public static readonly FAILED = 5;

    private _result = 0;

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
