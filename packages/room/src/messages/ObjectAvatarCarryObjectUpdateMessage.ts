import { ObjectStateUpdateMessage } from './ObjectStateUpdateMessage';

export class ObjectAvatarCarryObjectUpdateMessage extends ObjectStateUpdateMessage
{
    private _itemType: number;
    private _itemName: string | null;

    constructor(itemType: number, itemName: string | null)
    {
        super();

        this._itemType = itemType;
        this._itemName = itemName;
    }

    public get itemType(): number
    {
        return this._itemType;
    }

    public get itemName(): string | null
    {
        return this._itemName;
    }
}