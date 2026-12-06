import { IMessageComposer } from '@octane/api';

/** Buys a name change with credits; the name is then picked in the usual name change window. The answer is a {@code NameChangeBoughtEvent}. */
export class BuyNameChangeComposer implements IMessageComposer<ConstructorParameters<typeof BuyNameChangeComposer>>
{
    private _data: ConstructorParameters<typeof BuyNameChangeComposer>;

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
