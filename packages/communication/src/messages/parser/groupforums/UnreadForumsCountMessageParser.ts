import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class UnreadForumsCountMessageParser implements IMessageParser
{
    private _count: number = 0;

    public flush(): boolean
    {
        this._count = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._count = wrapper.readInt();

        return true;
    }

    public get count(): number
    {
        return this._count;
    }
}
