import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** The answer to a teleport relink: 0 when the two teleports are now linked, 1 when the server refused. */
export class TeleportRelinkResultParser implements IMessageParser
{
    public static readonly SUCCESS = 0;
    public static readonly FAILED = 1;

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
