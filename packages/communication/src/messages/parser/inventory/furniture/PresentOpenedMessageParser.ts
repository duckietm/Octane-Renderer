import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class PresentOpenedMessageParser implements IMessageParser
{
    private _itemType: string = '';
    private _classId: number = 0;
    private _productCode: string = '';
    private _placedItemId: number = 0;
    private _placedItemType: string = '';
    private _placedInRoom: boolean = false;
    private _petFigureString: string = '';
    private _amount: number = 0;

    public flush(): boolean
    {
        this._itemType = '';
        this._classId = 0;
        this._productCode = '';
        this._amount = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._itemType = wrapper.readString();
        this._classId = wrapper.readInt();
        this._productCode = wrapper.readString();
        this._placedItemId = wrapper.readInt();
        this._placedItemType = wrapper.readString();
        this._placedInRoom = wrapper.readBoolean();
        this._petFigureString = wrapper.readString();
        // A present of currency ends with its amount; other presents and older servers stop before.
        this._amount = 0;

        if(!wrapper.bytesAvailable) return true;

        this._amount = wrapper.readInt();

        return true;
    }

    public get itemType(): string
    {
        return this._itemType;
    }

    public get classId(): number
    {
        return this._classId;
    }

    public get productCode(): string
    {
        return this._productCode;
    }

    public get placedItemId(): number
    {
        return this._placedItemId;
    }

    public get placedItemType(): string
    {
        return this._placedItemType;
    }

    public get placedInRoom(): boolean
    {
        return this._placedInRoom;
    }

    public get petFigureString(): string
    {
        return this._petFigureString;
    }

    public get amount(): number
    {
        return this._amount;
    }
}
