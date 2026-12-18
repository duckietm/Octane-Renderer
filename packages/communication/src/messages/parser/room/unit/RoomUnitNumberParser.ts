import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomUnitNumberParser implements IMessageParser
{
    private _unitId: number = 0;
    private _value: number = 0;

    public flush(): boolean
    {
        this._unitId = 0;
        this._value = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._unitId = wrapper.readInt();
        this._value = wrapper.readInt();

        return true;
    }

    public get unitId(): number
    {
        return this._unitId;
    }

    public get value(): number
    {
        return this._value;
    }
}
