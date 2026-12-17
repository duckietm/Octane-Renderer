import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class PetRemovedFromInventoryParser implements IMessageParser
{
    private _petId: number = 0;

    public flush(): boolean
    {
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._petId = wrapper.readInt();

        return true;
    }

    public get petId(): number
    {
        return this._petId;
    }
}
