import { IMessageComposer } from '@octane/api';

/** Asks which collectibles a user in the room wears (room unit id), for their infostand. Answered by {@code WornCollectiblesEvent}. */
export class GetWornCollectiblesComposer implements IMessageComposer<ConstructorParameters<typeof GetWornCollectiblesComposer>>
{
    private _data: ConstructorParameters<typeof GetWornCollectiblesComposer>;

    constructor(roomUnitId: number)
    {
        this._data = [ roomUnitId ];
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
