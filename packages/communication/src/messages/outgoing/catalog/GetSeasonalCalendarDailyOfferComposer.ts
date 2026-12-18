import { IMessageComposer } from '@octane/api';

export class GetSeasonalCalendarDailyOfferComposer implements IMessageComposer<ConstructorParameters<typeof GetSeasonalCalendarDailyOfferComposer>>
{
    private _data: ConstructorParameters<typeof GetSeasonalCalendarDailyOfferComposer> | null;

    constructor()
    {
        this._data = [];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetSeasonalCalendarDailyOfferComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
