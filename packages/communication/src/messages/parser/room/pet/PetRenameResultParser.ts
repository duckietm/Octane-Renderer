import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** The answer to a pet rename: the pet's id and a result code (0 renamed, see the constants for the rest). */
export class PetRenameResultParser implements IMessageParser
{
    public static readonly OK = 0;
    public static readonly TOO_SHORT = 1;
    public static readonly TOO_LONG = 2;
    public static readonly INVALID_CHARACTERS = 3;
    public static readonly NOT_ALLOWED = 4;
    public static readonly NOT_YOUR_PET = 5;

    private _petId = 0;
    private _result = 0;

    public flush(): boolean
    {
        this._petId = 0;
        this._result = 0;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._petId = wrapper.readInt();
        this._result = wrapper.readInt();

        return true;
    }

    public get petId(): number
    {
        return this._petId;
    }

    public get result(): number
    {
        return this._result;
    }
}
