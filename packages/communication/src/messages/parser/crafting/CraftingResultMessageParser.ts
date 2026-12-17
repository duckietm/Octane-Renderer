import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { CraftingResultObjectParser } from './CraftingResultObjectParser';

export class CraftingResultMessageParser implements IMessageParser
{
    private _success: boolean = false;
    private _result: CraftingResultObjectParser | null = null;

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;
        this._success = wrapper.readBoolean();
        if(this._success)
        {
            this._result = new CraftingResultObjectParser(wrapper);
        }
        return true;
    }

    public flush(): boolean
    {
        this._success = false;
        return true;
    }

    public get success(): boolean
    {
        return this._success;
    }

    public get result(): CraftingResultObjectParser | null
    {
        return this._result;
    }
}
