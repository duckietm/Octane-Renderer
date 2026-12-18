import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { FurnitureWallDataParser } from './FurnitureWallDataParser';

export class FurnitureWallAddParser implements IMessageParser
{
    private _item: FurnitureWallDataParser | null = null;

    public flush(): boolean
    {
        this._item = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._item = new FurnitureWallDataParser(wrapper);
        this._item.username = wrapper.readString();

        return true;
    }

    public get item(): FurnitureWallDataParser | null
    {
        return this._item;
    }
}
