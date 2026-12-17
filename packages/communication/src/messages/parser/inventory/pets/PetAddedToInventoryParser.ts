import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { PetData } from './PetData';

export class PetAddedToInventoryParser implements IMessageParser
{
    private _pet: PetData | null = null;
    private _boughtAsGift: boolean = false;

    public flush(): boolean
    {
        this._pet = null;
        this._boughtAsGift = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        this._pet = new PetData(wrapper);
        this._boughtAsGift = wrapper.readBoolean();

        return true;
    }

    public get pet(): PetData | null
    {
        return this._pet;
    }

    public get boughtAsGift(): boolean
    {
        return this._boughtAsGift;
    }
}
