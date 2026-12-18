import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomEntryTileMessageParser implements IMessageParser
{
    private _x: number = 0;
    private _y: number = 0;
    private _direction: number = 0;

    public flush(): boolean
    {
        this._x = 0;
        this._y = 0;
        this._direction = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._x = wrapper.readInt();
        this._y = wrapper.readInt();
        this._direction = wrapper.readInt();

        return true;
    }

    public get x(): number
    {
        return this._x;
    }

    public get y(): number
    {
        return this._y;
    }

    public get direction(): number
    {
        return this._direction;
    }
}
