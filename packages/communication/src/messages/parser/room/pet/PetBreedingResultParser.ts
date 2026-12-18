import { IMessageDataWrapper, IMessageParser, PetBreedingResultData } from '@octane/api';

export class PetBreedingResultParser implements IMessageParser
{
    private _resultData: PetBreedingResultData | null = null;
    private _otherResultData: PetBreedingResultData | null = null;

    public flush(): boolean
    {
        this._resultData = null;
        this._otherResultData = null;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._resultData = new PetBreedingResultData(wrapper);
        this._otherResultData = new PetBreedingResultData(wrapper);

        return true;
    }

    public get resultData(): PetBreedingResultData | null
    {
        return this._resultData;
    }

    public get otherResultData(): PetBreedingResultData | null
    {
        return this._otherResultData;
    }
}
