import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class AvailabilityTimeMessageParser implements IMessageParser
{
    private _isOpen: boolean = false;
    private _minutesUntilChange: number = 0;

    public flush(): boolean
    {
        this._isOpen = false;
        this._minutesUntilChange = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._isOpen = (wrapper.readInt() > 0);
        this._minutesUntilChange = wrapper.readInt();

        return true;
    }

    public get isOpen(): boolean
    {
        return this._isOpen;
    }

    public get minutesUntilChange(): number
    {
        return this._minutesUntilChange;
    }
}
