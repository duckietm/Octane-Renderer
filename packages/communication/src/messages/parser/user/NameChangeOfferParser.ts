import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/**
 * The paid name change offer: the price in credits (-1 while the hotel does not offer it), the days until one can be
 * bought again, and whether the user may already change their name.
 */
export class NameChangeOfferParser implements IMessageParser
{
    private _credits = -1;
    private _daysLeft = 0;
    private _allowed = false;

    public flush(): boolean
    {
        this._credits = -1;
        this._daysLeft = 0;
        this._allowed = false;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._credits = wrapper.readInt();
        this._daysLeft = wrapper.readInt();
        this._allowed = wrapper.readBoolean();

        return true;
    }

    public get credits(): number
    {
        return this._credits;
    }

    public get daysLeft(): number
    {
        return this._daysLeft;
    }

    public get allowed(): boolean
    {
        return this._allowed;
    }
}
