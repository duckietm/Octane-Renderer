import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomUnitIdleParser implements IMessageParser
{
    private _unitId: number = 0;
    private _isIdle: boolean = false;

    public flush(): boolean
    {
        this._unitId = 0;
        this._isIdle = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._unitId = wrapper.readInt();
        this._isIdle = wrapper.readBoolean();

        return true;
    }

    public get unitId(): number
    {
        return this._unitId;
    }

    public get isIdle(): boolean
    {
        return this._isIdle;
    }
}
