import { IMessageComposer } from '@octane/api';

/** Asks what sending a pet to retirement costs. The answer is a {@code PetRetirementPriceEvent}. */
export class GetPetRetirementPriceComposer implements IMessageComposer<ConstructorParameters<typeof GetPetRetirementPriceComposer>>
{
    private _data: ConstructorParameters<typeof GetPetRetirementPriceComposer>;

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
