import { IMessageComposer } from '@octane/api';

/** Takes all of the player's furni back from one room into the inventory. The answer is a {@code FurniRoomPickedUpEvent}. */
export class PickUpFurniFromRoomComposer implements IMessageComposer<ConstructorParameters<typeof PickUpFurniFromRoomComposer>>
{
    private _data: ConstructorParameters<typeof PickUpFurniFromRoomComposer>;

    constructor(roomId: number)
    {
        this._data = [ roomId ];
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
