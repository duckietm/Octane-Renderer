import { IMessageComposer } from '@octane/api';

export class BuildersClubPlaceWallItemMessageComposer implements IMessageComposer<ConstructorParameters<typeof BuildersClubPlaceWallItemMessageComposer>>
{
    private _data: ConstructorParameters<typeof BuildersClubPlaceWallItemMessageComposer> | null;

    constructor(pageId: number, offerId: number, extraParam: string, location: string, confirmed: boolean = false)
    {
        this._data = [pageId, offerId, extraParam, location, confirmed];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('BuildersClubPlaceWallItemMessageComposer is disposed');

        return this._data;
    }
}
