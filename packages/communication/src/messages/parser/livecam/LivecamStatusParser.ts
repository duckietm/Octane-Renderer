import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/**
 * S→C 10325 (custom, Polaris): what the hotel livecam shows now. Room id 0 means nothing is on air. A livecam
 * viewer enters the room when the id changes; the server only answers entering the room on air.
 */
export class LivecamStatusParser implements IMessageParser
{
    private _roomId: number = 0;
    private _roomName: string = '';
    private _ownerName: string = '';
    private _secondsLeft: number = 0;
    private _rotateSeconds: number = 0;
    private _usersInRoom: number = 0;

    public flush(): boolean
    {
        this._roomId = 0;
        this._roomName = '';
        this._ownerName = '';
        this._secondsLeft = 0;
        this._rotateSeconds = 0;
        this._usersInRoom = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._roomId = wrapper.readInt();
        this._roomName = wrapper.readString();
        this._ownerName = wrapper.readString();
        this._secondsLeft = wrapper.readInt();
        this._rotateSeconds = wrapper.readInt();
        this._usersInRoom = wrapper.readInt();

        return true;
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    public get roomName(): string
    {
        return this._roomName;
    }

    public get ownerName(): string
    {
        return this._ownerName;
    }

    public get secondsLeft(): number
    {
        return this._secondsLeft;
    }

    public get rotateSeconds(): number
    {
        return this._rotateSeconds;
    }

    public get usersInRoom(): number
    {
        return this._usersInRoom;
    }
}
