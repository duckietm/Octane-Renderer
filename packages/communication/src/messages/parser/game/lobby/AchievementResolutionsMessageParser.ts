import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { AchievementResolutionData } from '../../inventory';

export class AchievementResolutionsMessageParser implements IMessageParser
{
    private _stuffId: number = -1;
    private _achievements: AchievementResolutionData[] = [];
    private _endTime: number = -1;

    public flush(): boolean
    {
        this._stuffId = -1;
        this._achievements = [];
        this._endTime = -1;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._stuffId = wrapper.readInt();
        this._achievements = [];
        const count = wrapper.readInt();
        let i = 0;
        while(i < count)
        {
            this._achievements.push(new AchievementResolutionData(wrapper));
            i++;
        }
        this._endTime = wrapper.readInt();

        return true;
    }

    public get stuffId():number
    {
        return this._stuffId;
    }

    public get achievements():AchievementResolutionData[]
    {
        return this._achievements;
    }

    public get endTime():number
    {
        return this._endTime;
    }
}
