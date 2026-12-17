import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class FurniRentOrBuyoutOfferMessageParser implements IMessageParser
{
    private _isWallItem: boolean = false;
    private _furniTypeName: string = '';
    private _buyout: boolean = false;
    private _priceInCredits: number = -1;
    private _priceInActivityPoints: number = -1;
    private _activityPointType: number = -1;

    public flush(): boolean
    {
        this._isWallItem = false;
        this._furniTypeName = '';
        this._buyout = false;
        this._priceInCredits = -1;
        this._priceInActivityPoints = -1;
        this._activityPointType = -1;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._isWallItem = wrapper.readBoolean();
        this._furniTypeName = wrapper.readString();
        this._buyout = wrapper.readBoolean();
        this._priceInCredits = wrapper.readInt();
        this._priceInActivityPoints = wrapper.readInt();
        this._activityPointType = wrapper.readInt();

        return true;
    }

    public get isWallItem(): boolean
    {
        return this._isWallItem;
    }

    public get furniTypeName(): string
    {
        return this._furniTypeName;
    }

    public get buyout(): boolean
    {
        return this._buyout;
    }

    public get priceInCredits(): number
    {
        return this._priceInCredits;
    }

    public get priceInActivityPoints(): number
    {
        return this._priceInActivityPoints;
    }

    public get activityPointType(): number
    {
        return this._activityPointType;
    }
}
