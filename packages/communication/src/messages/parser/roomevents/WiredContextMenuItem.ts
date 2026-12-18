import { IMessageDataWrapper } from '@octane/api';

/**
 * One row of a wired context menu (AIR `WiredContextMenuItem`): the add-on's item id (sent back on a click), the final
 * text (placeholders already resolved by the server) and whether the row may be clicked.
 */
export class WiredContextMenuItem
{
    private _id: number;
    private _text: string;
    private _enabled: boolean;

    constructor(id: number, text: string, enabled: boolean)
    {
        this._id = id;
        this._text = text;
        this._enabled = enabled;
    }

    /** Reads one item: int id, string text, boolean enabled. */
    public static read(wrapper: IMessageDataWrapper): WiredContextMenuItem
    {
        const id = wrapper.readInt();
        const text = wrapper.readString();
        const enabled = wrapper.readBoolean();

        return new WiredContextMenuItem(id, text, enabled);
    }

    public get id(): number
    {
        return this._id;
    }

    public get text(): string
    {
        return this._text;
    }

    public get enabled(): boolean
    {
        return this._enabled;
    }
}

/** The shared item list of the wired context menu packets: int count, then count items. */
export const readWiredContextMenuItems = (wrapper: IMessageDataWrapper): WiredContextMenuItem[] =>
{
    const items: WiredContextMenuItem[] = [];
    let count = wrapper.readInt();

    while(count > 0)
    {
        items.push(WiredContextMenuItem.read(wrapper));
        count--;
    }

    return items;
};
