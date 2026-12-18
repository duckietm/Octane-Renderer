import { IMessageComposer } from '@octane/api';

export class GetNextTargetedOfferComposer implements IMessageComposer<ConstructorParameters<typeof GetNextTargetedOfferComposer>>
{
    private _data: ConstructorParameters<typeof GetNextTargetedOfferComposer> | null;

    constructor(offerId: number)
    {
        this._data = [offerId];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetNextTargetedOfferComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
