import { IMessageComposer } from '@octane/api';

export class GetLimitedOfferAppearingNextComposer implements IMessageComposer<ConstructorParameters<typeof GetLimitedOfferAppearingNextComposer>>
{
    private _data: ConstructorParameters<typeof GetLimitedOfferAppearingNextComposer> | null;

    constructor()
    {
        this._data = [];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetLimitedOfferAppearingNextComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
