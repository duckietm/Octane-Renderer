import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomUnitExpressionParser implements IMessageParser
{
    private _unitId: number = 0;
    private _expression: number = 0;

    public flush(): boolean
    {
        this._unitId = 0;
        this._expression = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._unitId = wrapper.readInt();
        this._expression = wrapper.readInt();

        return true;
    }

    public get unitId(): number
    {
        return this._unitId;
    }

    public get expression(): number
    {
        return this._expression;
    }
}
