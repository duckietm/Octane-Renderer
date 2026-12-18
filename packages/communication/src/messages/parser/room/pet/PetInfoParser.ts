import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class PetInfoParser implements IMessageParser
{
    private _id: number = -1;
    private _name: string = '';
    private _level: number = 0;
    private _maximumLevel: number = 0;
    private _experience: number = 0;
    private _energy: number = 0;
    private _happyness: number = 0;
    private _levelExperienceGoal: number = 0;
    private _maximumEnergy: number = 0;
    private _maximumHappyness: number = 0;
    private _respect: number = 0;
    private _ownerId: number = 0;
    private _ownerName: string = '';
    private _age: number = 0;
    private _rarityLevel: number = 0;
    private _saddle: boolean = false;
    private _rider: boolean = false;
    private _breedable: boolean = false;
    private _fullyGrown: boolean = false;
    private _dead: boolean = false;
    private _maximumTimeToLive: number = 0;
    private _remainingTimeToLive: number = 0;
    private _remainingGrowTime: number = 0;
    private _skillThresholds: number[] = [];
    private _publiclyRideable: number = 0;
    private _unknownRarity: number = 0;
    private _publiclyBreedable: boolean = false;

    public flush(): boolean
    {
        this._id = -1;
        this._skillThresholds = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._id = wrapper.readInt();
        this._name = wrapper.readString();
        this._level = wrapper.readInt();
        this._maximumLevel = wrapper.readInt();
        this._experience = wrapper.readInt();
        this._levelExperienceGoal = wrapper.readInt();
        this._energy = wrapper.readInt();
        this._maximumEnergy = wrapper.readInt();
        this._happyness = wrapper.readInt();
        this._maximumHappyness = wrapper.readInt();
        this._respect = wrapper.readInt();
        this._ownerId = wrapper.readInt();
        this._age = wrapper.readInt();
        this._ownerName = wrapper.readString();
        this._rarityLevel = wrapper.readInt();
        this._saddle = wrapper.readBoolean();
        this._rider = wrapper.readBoolean();

        let total = wrapper.readInt();

        while(total > 0)
        {
            this._skillThresholds.push(wrapper.readInt());

            total--;
        }

        // Numeric order: the default sort compares text, so 100 came before 20.
        this._skillThresholds.sort((a, b) => a - b);
        this._publiclyRideable = wrapper.readInt();
        this._breedable = wrapper.readBoolean();
        this._fullyGrown = wrapper.readBoolean();
        this._dead = wrapper.readBoolean();
        this._unknownRarity = wrapper.readInt();
        this._maximumTimeToLive = wrapper.readInt();
        this._remainingTimeToLive = wrapper.readInt();
        this._remainingGrowTime = wrapper.readInt();
        this._publiclyBreedable = wrapper.readBoolean();

        return true;
    }

    public get id(): number
    {
        return this._id;
    }

    public get name(): string
    {
        return this._name;
    }

    public get level(): number
    {
        return this._level;
    }

    public get maximumLevel(): number
    {
        return this._maximumLevel;
    }

    public get experience(): number
    {
        return this._experience;
    }

    public get energy(): number
    {
        return this._energy;
    }

    public get happyness(): number
    {
        return this._happyness;
    }

    public get levelExperienceGoal(): number
    {
        return this._levelExperienceGoal;
    }

    public get maximumEnergy(): number
    {
        return this._maximumEnergy;
    }

    public get maximumHappyness(): number
    {
        return this._maximumHappyness;
    }

    public get respect(): number
    {
        return this._respect;
    }

    public get ownerId(): number
    {
        return this._ownerId;
    }

    public get ownerName(): string
    {
        return this._ownerName;
    }

    public get age(): number
    {
        return this._age;
    }

    public get rarityLevel(): number
    {
        return this._rarityLevel;
    }

    public get saddle(): boolean
    {
        return this._saddle;
    }

    public get rider(): boolean
    {
        return this._rider;
    }

    public get breedable(): boolean
    {
        return this._breedable;
    }

    public get fullyGrown(): boolean
    {
        return this._fullyGrown;
    }

    public get dead(): boolean
    {
        return this._dead;
    }

    public get maximumTimeToLive(): number
    {
        return this._maximumTimeToLive;
    }

    public get remainingTimeToLive(): number
    {
        return this._remainingTimeToLive;
    }

    public get remainingGrowTime(): number
    {
        return this._remainingGrowTime;
    }

    public get skillTresholds(): number[]
    {
        return this._skillThresholds;
    }

    public get publiclyRideable(): number
    {
        return this._publiclyRideable;
    }

    public get unknownRarity(): number
    {
        return this._unknownRarity;
    }

    public get publiclyBreedable(): boolean
    {
        return this._publiclyBreedable;
    }
}
