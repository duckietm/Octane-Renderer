import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { readWiredContextMenuItems, WiredContextMenuItem } from './WiredContextMenuItem';

/**
 * The answer to a unit selection (AIR 3389, ours 9460): the unit's room index, whether the normal menu may open and,
 * when bytes remain, the wired context menu items for that unit.
 */
export class WiredClickUserResponseParser implements IMessageParser
{
    private _index: number = 0;
    private _openMenu: boolean = false;
    private _items: WiredContextMenuItem[] = [];

    public flush(): boolean
    {
        this._index = 0;
        this._openMenu = false;
        this._items = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._index = wrapper.readInt();
        this._openMenu = wrapper.readBoolean();
        this._items = [];

        if(!wrapper.bytesAvailable) return true;

        this._items = readWiredContextMenuItems(wrapper);

        return true;
    }

    public get index(): number
    {
        return this._index;
    }

    public get openMenu(): boolean
    {
        return this._openMenu;
    }

    /** The wired context menu items for the unit; empty when the server sent none. */
    public get items(): WiredContextMenuItem[]
    {
        return this._items;
    }
}
