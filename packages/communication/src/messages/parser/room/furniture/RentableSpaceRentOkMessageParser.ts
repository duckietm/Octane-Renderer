import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RentableSpaceRentOkMessageParser implements IMessageParser
{
    private _expiryTime: number = 0;

    public flush(): boolean
    {
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._expiryTime = wrapper.readInt();

        return true;
    }

    public get expiryTime(): number
    {
        return this._expiryTime;
    }
}
