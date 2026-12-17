import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class NestBreedingSuccessParser implements IMessageParser
{
    private _rarityCategory: number = -1;
    private _petId: number = -1;

    public flush(): boolean
    {
        this._petId = -1;
        this._rarityCategory = -1;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        this._petId = wrapper.readInt();
        this._rarityCategory = wrapper.readInt();

        return true;
    }

    public get rarityCategory(): number
    {
        return this._rarityCategory;
    }

    public get petId(): number
    {
        return this._petId;
    }
}
