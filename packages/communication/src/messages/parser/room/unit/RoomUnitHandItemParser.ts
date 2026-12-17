import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomUnitHandItemParser implements IMessageParser
{
    private _unitId: number = 0;
    private _handId: number = 0;

    public flush(): boolean
    {
        this._unitId = 0;
        this._handId = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._unitId = wrapper.readInt();
        this._handId = wrapper.readInt();

        return true;
    }

    public get unitId(): number
    {
        return this._unitId;
    }

    public get handId(): number
    {
        return this._handId;
    }
}
