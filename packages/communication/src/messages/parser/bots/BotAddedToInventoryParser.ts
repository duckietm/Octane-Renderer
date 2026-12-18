import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { BotData } from './BotData';

export class BotAddedToInventoryParser implements IMessageParser
{
    private _item: BotData | null = null;
    private _openInventory: boolean = false;

    public flush(): boolean
    {
        this._item = null;
        this._openInventory = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._item = new BotData(wrapper);
        this._openInventory = wrapper.readBoolean();

        return true;
    }

    public get item(): BotData | null
    {
        return this._item;
    }

    public openInventory(): boolean
    {
        return this._openInventory;
    }
}
