import { IMessageComposer } from '@octane/api';

/** Tells the server what this client calls the pet commands: one {@code id=name} per line. */
export class SetPetCommandNamesComposer implements IMessageComposer<ConstructorParameters<typeof SetPetCommandNamesComposer>>
{
    private _data: ConstructorParameters<typeof SetPetCommandNamesComposer>;

    constructor(names: string)
    {
        this._data = [ names ];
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
