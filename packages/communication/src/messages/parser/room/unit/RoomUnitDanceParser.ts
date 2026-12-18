import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomUnitDanceParser implements IMessageParser
{
    private _unitId: number = 0;
    private _danceId: number = 0;

    public flush(): boolean
    {
        this._unitId = 0;
        this._danceId = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._unitId = wrapper.readInt();
        this._danceId = wrapper.readInt();

        return true;
    }

    public get unitId(): number
    {
        return this._unitId;
    }

    public get danceId(): number
    {
        return this._danceId;
    }
}
