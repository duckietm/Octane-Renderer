import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** One collectible a user wears: its product (type, item type and code), the serial of their copy and the series size. */
export interface WornCollectibleData
{
    /** The avatar collectible put on in the avatar editor; the others are clothing in the look. */
    avatar: boolean;
    /** {@link CollectibleProductData} type ids. */
    productTypeId: number;
    /** The item type as the hub sends it: a furni's sprite id, an effect id, a badge code, ... */
    itemTypeId: string;
    productCode: string;
    serial: number;
    /** How many copies the series has; 0 for an unlimited series. */
    seriesSize: number;
}

/** The collectibles a user in the room wears: their room unit id, then the list. */
export class WornCollectiblesParser implements IMessageParser
{
    private _roomUnitId = -1;
    private _items: WornCollectibleData[] = [];

    public flush(): boolean
    {
        this._roomUnitId = -1;
        this._items = [];
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._roomUnitId = wrapper.readInt();
        this._items = [];

        const count = wrapper.readInt();

        for(let i = 0; i < count; i++)
        {
            this._items.push({
                avatar: wrapper.readBoolean(),
                productTypeId: wrapper.readInt(),
                itemTypeId: wrapper.readString(),
                productCode: wrapper.readString(),
                serial: wrapper.readInt(),
                seriesSize: wrapper.readInt()
            });
        }

        return true;
    }

    public get roomUnitId(): number
    {
        return this._roomUnitId;
    }

    public get items(): WornCollectibleData[]
    {
        return this._items;
    }
}
