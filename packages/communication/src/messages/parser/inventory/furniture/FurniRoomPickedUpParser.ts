import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** The answer to taking the player's furni back from a room: the room, a result code and how many furni came back. */
export class FurniRoomPickedUpParser implements IMessageParser
{
    public static readonly OK = 0;
    public static readonly DISABLED = 1;
    public static readonly NOTHING_THERE = 2;

    private _roomId = 0;
    private _result = 0;
    private _count = 0;

    public flush(): boolean
    {
        this._roomId = 0;
        this._result = 0;
        this._count = 0;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._roomId = wrapper.readInt();
        this._result = wrapper.readInt();
        this._count = wrapper.readInt();

        return true;
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    public get result(): number
    {
        return this._result;
    }

    public get count(): number
    {
        return this._count;
    }
}
