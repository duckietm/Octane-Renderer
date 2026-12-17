import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { CommunityGoalHallOfFameData } from './CommunityGoalHallOfFameData';

export class CommunityGoalHallOfFameMessageParser implements IMessageParser
{
    private _data: CommunityGoalHallOfFameData | null = null;

    public flush(): boolean
    {
        this._data = null;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._data = new CommunityGoalHallOfFameData(wrapper);
        return true;
    }

    public get data(): CommunityGoalHallOfFameData | null
    {
        return this._data;
    }
}
