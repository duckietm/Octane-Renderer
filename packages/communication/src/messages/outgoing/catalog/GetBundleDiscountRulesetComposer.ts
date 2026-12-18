import { IMessageComposer } from '@octane/api';

export class GetBundleDiscountRulesetComposer implements IMessageComposer<ConstructorParameters<typeof GetBundleDiscountRulesetComposer>>
{
    private _data: ConstructorParameters<typeof GetBundleDiscountRulesetComposer> | null;

    constructor()
    {
        this._data = [];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetBundleDiscountRulesetComposer is disposed');

        return this._data;
    }
}
