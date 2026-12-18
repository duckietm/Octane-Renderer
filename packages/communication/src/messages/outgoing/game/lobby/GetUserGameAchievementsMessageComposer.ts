import { IMessageComposer } from '@octane/api';

export class GetUserGameAchievementsMessageComposer implements IMessageComposer<ConstructorParameters<typeof GetUserGameAchievementsMessageComposer>>
{
    private _data: ConstructorParameters<typeof GetUserGameAchievementsMessageComposer> | null;

    constructor(userId: number)
    {
        this._data = [ userId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetUserGameAchievementsMessageComposer is disposed');

        return this._data;
    }
}
