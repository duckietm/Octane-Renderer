import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class FavouriteChangedMessageParser implements IMessageParser
{
    private _flatId: number = 0;
    private _added: boolean = false;

    public flush(): boolean
    {
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._flatId = wrapper.readInt();
        this._added = wrapper.readBoolean();

        return true;
    }

    public get flatId(): number
    {
        return this._flatId;
    }

    public get added(): boolean
    {
        return this._added;
    }
}
