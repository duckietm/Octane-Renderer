import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { CatalogPageMessageOfferData } from './CatalogPageMessageOfferData';

export class ProductOfferMessageParser implements IMessageParser
{
    private _offer: CatalogPageMessageOfferData | null = null;

    public flush(): boolean
    {
        this._offer = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._offer = new CatalogPageMessageOfferData(wrapper);

        return true;
    }

    public get offer(): CatalogPageMessageOfferData | null
    {
        return this._offer;
    }
}
