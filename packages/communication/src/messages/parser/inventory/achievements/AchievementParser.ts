import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { AchievementData } from './AchievementData';

export class AchievementParser implements IMessageParser
{
    private _achievement: AchievementData | null = null;

    public flush(): boolean
    {
        this._achievement = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._achievement = new AchievementData(wrapper);

        if(!wrapper.bytesAvailable) return true;

        this._achievement.state = wrapper.readShort();

        return true;
    }

    public get achievement(): AchievementData | null
    {
        return this._achievement;
    }
}
