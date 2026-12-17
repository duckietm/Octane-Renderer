import { IMessageComposer } from '@octane/api';

export class PurchaseBasicMembershipExtensionComposer implements IMessageComposer<ConstructorParameters<typeof PurchaseBasicMembershipExtensionComposer>>
{
    private _data: ConstructorParameters<typeof PurchaseBasicMembershipExtensionComposer> | null;

    constructor(offerId: number)
    {
        this._data = [offerId];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('PurchaseBasicMembershipExtensionComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
