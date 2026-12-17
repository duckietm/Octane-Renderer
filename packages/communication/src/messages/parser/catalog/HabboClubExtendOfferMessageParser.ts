import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { ClubOfferExtendData } from './ClubOfferExtendData';

export class HabboClubExtendOfferMessageParser implements IMessageParser
{
    private _offer: ClubOfferExtendData | null = null;

    public flush(): boolean
    {
        this._offer = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._offer = new ClubOfferExtendData(wrapper);

        return true;
    }

    public get offer(): ClubOfferExtendData | null
    {
        return this._offer;
    }
}
