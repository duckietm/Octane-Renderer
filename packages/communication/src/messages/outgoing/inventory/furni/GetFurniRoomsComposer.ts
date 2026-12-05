import { IMessageComposer } from '@octane/api';

/** Asks which rooms hold the player's furni, and how much in each. The answer is a {@code FurniRoomsEvent}. */
export class GetFurniRoomsComposer implements IMessageComposer<ConstructorParameters<typeof GetFurniRoomsComposer>>
{
    private _data: ConstructorParameters<typeof GetFurniRoomsComposer>;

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
