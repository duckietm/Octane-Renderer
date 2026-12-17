import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class PetScratchFailedMessageParser implements IMessageParser
{
    private _currentAge: number = -1;
    private _requiredAge: number = -1;

    flush(): boolean
    {
        this._currentAge = -1;
        this._requiredAge = -1;

        return true;
    }

    parse(wrapper: IMessageDataWrapper): boolean
    {
        this._currentAge = wrapper.readInt();
        this._requiredAge = wrapper.readInt();

        return true;
    }

    public get currentAge(): number
    {
        return this._currentAge;
    }

    public get requiredAge(): number
    {
        return this._requiredAge;
    }
}
