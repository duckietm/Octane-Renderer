import { IMessageComposer } from '@octane/api';

export class ClaimEarningsRewardComposer implements IMessageComposer<ConstructorParameters<typeof ClaimEarningsRewardComposer>>
{
    private _data: ConstructorParameters<typeof ClaimEarningsRewardComposer> | null;

    constructor(categoryKey: string)
    {
        this._data = [categoryKey];
    }

    public dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('ClaimEarningsRewardComposer is disposed');

        return this._data;
    }
}
