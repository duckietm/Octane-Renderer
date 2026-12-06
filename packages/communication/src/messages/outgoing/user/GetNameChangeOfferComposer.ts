import { IMessageComposer } from '@octane/api';

/** Asks what a paid name change costs and when one can be bought. The answer is a {@code NameChangeOfferEvent}. */
export class GetNameChangeOfferComposer implements IMessageComposer<ConstructorParameters<typeof GetNameChangeOfferComposer>>
{
    private _data: ConstructorParameters<typeof GetNameChangeOfferComposer>;

    constructor()
    {
        this._data = [];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
