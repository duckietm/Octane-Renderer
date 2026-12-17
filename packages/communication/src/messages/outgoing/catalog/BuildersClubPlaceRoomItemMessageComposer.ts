import { IMessageComposer } from '@octane/api';

export class BuildersClubPlaceRoomItemMessageComposer implements IMessageComposer<ConstructorParameters<typeof BuildersClubPlaceRoomItemMessageComposer>>
{
    private _data: ConstructorParameters<typeof BuildersClubPlaceRoomItemMessageComposer> | null;

    constructor(pageId: number, offerId: number, extraParam: string, x: number, y: number, direction: number, confirmed: boolean = false)
    {
        this._data = [pageId, offerId, extraParam, x, y, direction, confirmed];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('BuildersClubPlaceRoomItemMessageComposer is disposed');

        return this._data;
    }
}
