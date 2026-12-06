import { IMessageComposer } from '@octane/api';

/** Asks the server to rename one of the player's own pets. The answer is a {@code PetRenameResultEvent}. */
export class RenamePetComposer implements IMessageComposer<ConstructorParameters<typeof RenamePetComposer>>
{
    private _data: ConstructorParameters<typeof RenamePetComposer>;

    constructor(petId: number, name: string)
    {
        this._data = [ petId, name ];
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
