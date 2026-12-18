import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { readWiredContextMenuItems, WiredContextMenuItem } from './WiredContextMenuItem';

/** The wired context menu of a furni (AIR 3571): the furni id (positive floor, negative wall), then the item list. */
export class WiredFurniContextMenuParser implements IMessageParser
{
    private _id: number = 0;
    private _items: WiredContextMenuItem[] = [];

    public flush(): boolean
    {
        this._id = 0;
        this._items = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._id = wrapper.readInt();
        this._items = readWiredContextMenuItems(wrapper);

        return true;
    }

    /** The furni id: positive for a floor item, negative for a wall item. */
    public get id(): number
    {
        return this._id;
    }

    public get items(): WiredContextMenuItem[]
    {
        return this._items;
    }
}
