import { IMessageComposer } from '@octane/api';

export class GetClubOffersMessageComposer implements IMessageComposer<ConstructorParameters<typeof GetClubOffersMessageComposer>>
{
    private _data: ConstructorParameters<typeof GetClubOffersMessageComposer> | null;

    constructor(offerId: number)
    {
        this._data = [offerId];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetClubOffersMessageComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
