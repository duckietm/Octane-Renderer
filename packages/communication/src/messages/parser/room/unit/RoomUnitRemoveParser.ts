import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomUnitRemoveParser implements IMessageParser
{
    private _unitId: number = 0;

    public flush(): boolean
    {
        this._unitId = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._unitId = parseInt(wrapper.readString());

        return true;
    }

    public get unitId(): number
    {
        return this._unitId;
    }
}
