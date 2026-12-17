import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { FurnitureFloorDataParser } from './FurnitureFloorDataParser';

export class FurnitureFloorAddParser implements IMessageParser
{
    private _item: FurnitureFloorDataParser | null = null;

    public flush(): boolean
    {
        this._item = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._item = new FurnitureFloorDataParser(wrapper);
        this._item.username = wrapper.readString();

        return true;
    }

    public get item(): FurnitureFloorDataParser | null
    {
        return this._item;
    }
}
