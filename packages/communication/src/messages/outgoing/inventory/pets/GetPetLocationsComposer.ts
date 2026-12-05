import { IMessageComposer } from '@octane/api';

/** Asks where the player's pets stand that are placed in rooms. The answer is a {@code PetLocationsEvent}. */
export class GetPetLocationsComposer implements IMessageComposer<ConstructorParameters<typeof GetPetLocationsComposer>>
{
    private _data: ConstructorParameters<typeof GetPetLocationsComposer>;

    constructor()
    {
        this._data = [ ];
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
