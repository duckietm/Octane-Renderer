import { IMessageComposer } from '@octane/api';

/** Sends one of the player's inventory pets to retirement, for good. The answer is a {@code PetRetirementResultEvent}. */
export class RetirePetComposer implements IMessageComposer<ConstructorParameters<typeof RetirePetComposer>>
{
    private _data: ConstructorParameters<typeof RetirePetComposer>;

    constructor(petId: number)
    {
        this._data = [ petId ];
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
