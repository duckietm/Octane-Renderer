import { IMessageComposer } from '@octane/api';

export class GetWeeklyGameRewardWinnersComposer implements IMessageComposer<ConstructorParameters<typeof GetWeeklyGameRewardWinnersComposer>>
{
    private _data: ConstructorParameters<typeof GetWeeklyGameRewardWinnersComposer> | null;

    constructor(gameTypeId: number)
    {
        this._data = [ gameTypeId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetWeeklyGameRewardWinnersComposer is disposed');

        return this._data;
    }
}
