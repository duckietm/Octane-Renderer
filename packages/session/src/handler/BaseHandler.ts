import { IConnection, IRoomHandlerListener } from '@octane/api';

export class BaseHandler
{
    // Both are let go of by dispose(); a packet still on its way then finds no listener and is ignored.
    private _connection: IConnection | null;
    private _listener: IRoomHandlerListener | null;
    private _roomId: number;

    constructor(connection: IConnection, listener: IRoomHandlerListener)
    {
        this._connection = connection;
        this._listener = listener;
        this._roomId = 0;
    }

    public dispose(): void
    {
        this._connection = null;
        this._listener = null;
    }

    public setRoomId(id: number): void
    {
        this._roomId = id;
    }

    public get connection(): IConnection | null
    {
        return this._connection;
    }

    public get listener(): IRoomHandlerListener | null
    {
        return this._listener;
    }

    public get roomId(): number
    {
        return this._roomId;
    }
}
