import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class AchievementResolutionProgressMessageParser implements IMessageParser
{
    private _stuffId: number = -1;
    private _achievementId: number = 0;
    private _requiredLevelBadgeCode: string = '';
    private _userProgress: number = 0;
    private _totalProgress: number = 0;
    private _endTime: number = 0;

    public flush(): boolean
    {
        this._stuffId = -1;
        this._achievementId = 0;
        this._requiredLevelBadgeCode = '';
        this._userProgress = 0;
        this._totalProgress = 0;
        this._endTime = 0;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._stuffId = wrapper.readInt();
        this._achievementId = wrapper.readInt();
        this._requiredLevelBadgeCode = wrapper.readString();
        this._userProgress = wrapper.readInt();
        this._totalProgress = wrapper.readInt();
        this._endTime = wrapper.readInt();

        return true;
    }

    public get stuffId():number
    {
        return this._stuffId;
    }

    public get achievementId():number
    {
        return this._achievementId;
    }

    public get requiredLevelBadgeCode():string
    {
        return this._requiredLevelBadgeCode;
    }

    public get userProgress():number
    {
        return this._userProgress;
    }

    public get totalProgress():number
    {
        return this._totalProgress;
    }

    public get endTime():number
    {
        return this._endTime;
    }
}
