import { IMessageComposer } from '@octane/api';

export class ResetResolutionAchievementMessageComposer implements IMessageComposer<ConstructorParameters<typeof ResetResolutionAchievementMessageComposer>>
{
    private _data: ConstructorParameters<typeof ResetResolutionAchievementMessageComposer> | null;

    constructor(achievementId: number)
    {
        this._data = [ achievementId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('ResetResolutionAchievementMessageComposer is disposed');

        return this._data;
    }
}
