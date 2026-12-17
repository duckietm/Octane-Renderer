import { IMessageComposer } from '@octane/api';

export class GetGameAchievementsMessageComposer implements IMessageComposer<ConstructorParameters<typeof GetGameAchievementsMessageComposer>>
{
    private _data: ConstructorParameters<typeof GetGameAchievementsMessageComposer> | null;

    constructor()
    {
        this._data = [ ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetGameAchievementsMessageComposer is disposed');

        return this._data;
    }
}
