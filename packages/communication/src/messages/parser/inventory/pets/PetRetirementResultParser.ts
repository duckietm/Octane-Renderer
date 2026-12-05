import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** The answer to a retirement: the pet's id and a result code (0 retired, see the constants for the rest). */
export class PetRetirementResultParser implements IMessageParser
{
    public static readonly OK = 0;
    public static readonly DISABLED = 1;
    public static readonly NOT_YOUR_PET = 2;
    public static readonly NOT_ENOUGH_CREDITS = 3;
    public static readonly FAILED = 4;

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
