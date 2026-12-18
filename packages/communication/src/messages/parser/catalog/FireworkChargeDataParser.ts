import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { FireworkChargeData } from './FireworkChargeData';

export class FireworkChargeDataParser implements IMessageParser
{
    private _fireworkChargeData: FireworkChargeData | null = null;

    public flush(): boolean
    {
        this._fireworkChargeData = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._fireworkChargeData = new FireworkChargeData(wrapper);

        return true;
    }

    public get fireworkChargeData(): FireworkChargeData | null
    {
        return this._fireworkChargeData;
    }
}
