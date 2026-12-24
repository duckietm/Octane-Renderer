import { IMessageComposer } from '@octane/api';

export class GetMarketplaceItemStatsComposer implements IMessageComposer<ConstructorParameters<typeof GetMarketplaceItemStatsComposer>>
{
    private _data: ConstructorParameters<typeof GetMarketplaceItemStatsComposer> | null;

    /** `category` is 1 for a floor item, 2 for a wall item, 3 for a unique (LTD) one; `itemId` is the sprite id; every poster shares one, so
     * `posterNumber` says which poster is meant (left out by older callers). */
    constructor(category: number, itemId: number, posterNumber?: string)
    {
        this._data = [category, itemId];

        if(posterNumber !== undefined) this._data.push(posterNumber);
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetMarketplaceItemStatsComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
