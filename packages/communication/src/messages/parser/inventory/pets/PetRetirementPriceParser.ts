import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** What sending a pet to retirement costs in credits: 0 is free, -1 means the hotel does not offer it. */
export class PetRetirementPriceParser implements IMessageParser
{
    private _credits = -1;

    public flush(): boolean
    {
        this._credits = -1;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._credits = wrapper.readInt();

        return true;
    }

    public get credits(): number
    {
        return this._credits;
    }
}
