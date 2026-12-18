import { IMessageComposer } from '@octane/api';

export class GetHabboBasicMembershipExtendOfferComposer implements IMessageComposer<ConstructorParameters<typeof GetHabboBasicMembershipExtendOfferComposer>>
{
    private _data: ConstructorParameters<typeof GetHabboBasicMembershipExtendOfferComposer> | null;

    constructor()
    {
        this._data = [];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetHabboBasicMembershipExtendOfferComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
