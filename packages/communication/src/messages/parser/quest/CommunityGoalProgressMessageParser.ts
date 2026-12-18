import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { CommunityGoalData } from './CommunityGoalData';

export class CommunityGoalProgressMessageParser implements IMessageParser
{
    private _data: CommunityGoalData | null = null;

    public flush(): boolean
    {
        this._data = null;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._data = new CommunityGoalData(wrapper);
        return true;
    }

    public get data(): CommunityGoalData | null
    {
        return this._data;
    }
}
