import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class InitCameraMessageParser implements IMessageParser
{
    private _creditPrice: number = 0;
    private _ducketPrice: number = 0;
    private _publishDucketPrice: number = 0;
    private _purchaseCurrency: number = 0;
    private _publishCurrency: number = 0;

    public flush(): boolean
    {
        this._creditPrice = 0;
        this._ducketPrice = 0;
        this._publishDucketPrice = 0;
        this._purchaseCurrency = 0;
        this._publishCurrency = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._creditPrice = wrapper.readInt();
        this._ducketPrice = wrapper.readInt();

        if(wrapper.bytesAvailable) this._publishDucketPrice = wrapper.readInt();

        if(wrapper.bytesAvailable)
        {
            this._purchaseCurrency = wrapper.readInt();
            this._publishCurrency = wrapper.readInt();
        }

        return true;
    }

    public get creditPrice(): number
    {
        return this._creditPrice;
    }

    public get ducketPrice(): number
    {
        return this._ducketPrice;
    }

    public get publishDucketPrice(): number
    {
        return this._publishDucketPrice;
    }

    /** The activity point type of `ducketPrice`: 0 (duckets) unless the hotel charges another currency. */
    public get purchaseCurrency(): number
    {
        return this._purchaseCurrency;
    }

    /** The activity point type of `publishDucketPrice`. */
    public get publishCurrency(): number
    {
        return this._publishCurrency;
    }
}
