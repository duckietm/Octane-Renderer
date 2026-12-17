import { IMessageComposer } from '@octane/api';

export class GetIsOfferGiftableComposer implements IMessageComposer<ConstructorParameters<typeof GetIsOfferGiftableComposer>>
{
    private _data: ConstructorParameters<typeof GetIsOfferGiftableComposer> | null;

    constructor(offerId: number)
    {
        this._data = [offerId];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetIsOfferGiftableComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
