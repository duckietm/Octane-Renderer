import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class MarketplaceConfigurationMessageParser implements IMessageParser
{
    private _enabled: boolean = false;
    private _commission: number = 0;
    private _credits: number = 0;
    private _advertisements: number = 0;
    private _maximumPrice: number = 0;
    private _minimumPrice: number = 0;
    private _offerTime: number = 0;
    private _displayTime: number = 0;
    private _sellingFeePercentage: number = 0;
    private _revenueLimit: number = 0;
    private _halfTaxLimit: number = 0;
    private _nftEnabled: boolean = false;
    private _nftMinimumPrice: number = 0;
    private _nftMaximumPrice: number = 0;
    private _nftOfferMinutes: number = 0;
    private _nftMaximumOpenOffers: number = 0;
    private _nftSellingFeePercentage: number = 0;
    private _nftHalfTaxLimit: number = 0;

    public flush(): boolean
    {
        this._enabled = false;
        this._commission = 0;
        this._credits = 0;
        this._advertisements = 0;
        this._maximumPrice = 0;
        this._minimumPrice = 0;
        this._offerTime = 0;
        this._displayTime = 0;
        this._sellingFeePercentage = 0;
        this._revenueLimit = 0;
        this._halfTaxLimit = 0;
        this._nftEnabled = false;
        this._nftMinimumPrice = 0;
        this._nftMaximumPrice = 0;
        this._nftOfferMinutes = 0;
        this._nftMaximumOpenOffers = 0;
        this._nftSellingFeePercentage = 0;
        this._nftHalfTaxLimit = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._enabled = wrapper.readBoolean();
        this._commission = wrapper.readInt();
        this._credits = wrapper.readInt();
        this._advertisements = wrapper.readInt();
        this._minimumPrice = wrapper.readInt();
        this._maximumPrice = wrapper.readInt();
        this._offerTime = wrapper.readInt();
        this._displayTime = wrapper.readInt();

        // AIR's seller fee fields, then its Collectibles marketplace part: both only while bytes remain.
        if(!wrapper.bytesAvailable) return true;

        this._sellingFeePercentage = wrapper.readInt();
        this._revenueLimit = wrapper.readInt();
        this._halfTaxLimit = wrapper.readInt();

        if(!wrapper.bytesAvailable) return true;

        this._nftEnabled = wrapper.readBoolean();
        this._nftMinimumPrice = wrapper.readInt();
        this._nftMaximumPrice = wrapper.readInt();
        this._nftOfferMinutes = wrapper.readInt();
        this._nftMaximumOpenOffers = wrapper.readInt();
        this._nftSellingFeePercentage = wrapper.readInt();
        this._nftHalfTaxLimit = wrapper.readInt();

        return true;
    }

    public get enabled(): boolean
    {
        return this._enabled;
    }

    public get commission(): number
    {
        return this._commission;
    }

    public get credits(): number
    {
        return this._credits;
    }

    public get advertisements(): number
    {
        return this._advertisements;
    }

    public get minimumPrice(): number
    {
        return this._minimumPrice;
    }

    public get maximumPrice(): number
    {
        return this._maximumPrice;
    }

    public get offerTime(): number
    {
        return this._offerTime;
    }

    public get displayTime(): number
    {
        return this._displayTime;
    }

    public get sellingFeePercentage(): number
    {
        return this._sellingFeePercentage;
    }

    public get revenueLimit(): number
    {
        return this._revenueLimit;
    }

    public get halfTaxLimit(): number
    {
        return this._halfTaxLimit;
    }

    /** The Collectibles marketplace (nft_* furni sold for emeralds) is on. */
    public get nftEnabled(): boolean
    {
        return this._nftEnabled;
    }

    public get nftMinimumPrice(): number
    {
        return this._nftMinimumPrice;
    }

    public get nftMaximumPrice(): number
    {
        return this._nftMaximumPrice;
    }

    public get nftOfferMinutes(): number
    {
        return this._nftOfferMinutes;
    }

    public get nftMaximumOpenOffers(): number
    {
        return this._nftMaximumOpenOffers;
    }

    public get nftSellingFeePercentage(): number
    {
        return this._nftSellingFeePercentage;
    }

    public get nftHalfTaxLimit(): number
    {
        return this._nftHalfTaxLimit;
    }
}
