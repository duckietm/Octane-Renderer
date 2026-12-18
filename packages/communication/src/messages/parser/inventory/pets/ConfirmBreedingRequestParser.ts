import { BreedingPetInfo, IMessageDataWrapper, IMessageParser, RarityCategoryData } from '@octane/api';

export class ConfirmBreedingRequestParser implements IMessageParser
{
    private _nestId: number = 0;
    private _pet1: BreedingPetInfo | null = null;
    private _pet2: BreedingPetInfo | null = null;
    private _rarityCategories: RarityCategoryData[] = [];
    private _resultPetType: number = 0;

    public flush(): boolean
    {
        this._nestId = 0;

        if(this._pet1)
        {
            this._pet1.dispose();
            this._pet1 = null;
        }

        if(this._pet2)
        {
            this._pet2.dispose();
            this._pet2 = null;
        }

        // flush() also runs on a brand-new parser, before the list exists.
        for(const k of this._rarityCategories ?? []) k && k.dispose();

        this._rarityCategories = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._nestId = wrapper.readInt();
        this._pet1 = new BreedingPetInfo(wrapper);
        this._pet2 = new BreedingPetInfo(wrapper);

        let totalCount = wrapper.readInt();

        while(totalCount > 0)
        {
            this._rarityCategories.push(new RarityCategoryData(wrapper));

            totalCount--;
        }

        this._resultPetType = wrapper.readInt();

        return true;
    }

    public get nestId(): number
    {
        return this._nestId;
    }

    public get pet1(): BreedingPetInfo | null
    {
        return this._pet1;
    }

    public get pet2(): BreedingPetInfo | null
    {
        return this._pet2;
    }

    public get rarityCategories(): RarityCategoryData[]
    {
        return this._rarityCategories;
    }

    public get resultPetType(): number
    {
        return this._resultPetType;
    }
}
