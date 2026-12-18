import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class ItemDataUpdateMessageParser implements IMessageParser
{
    private _itemId: number = 0;
    private _data: string = '';

    public flush(): boolean
    {
        this._itemId = 0;
        this._data = '';

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._itemId = parseInt(wrapper.readString());
        this._data = wrapper.readString();

        return true;
    }

    public get furnitureId(): number
    {
        return this._itemId;
    }

    public get data(): string
    {
        return this._data;
    }
}
