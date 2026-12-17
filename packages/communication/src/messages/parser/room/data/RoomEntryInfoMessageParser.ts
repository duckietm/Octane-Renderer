import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomEntryInfoMessageParser implements IMessageParser
{
    private _roomId: number = 0;
    private _isOwner: boolean = false;

    public flush(): boolean
    {
        this._roomId = 0;
        this._isOwner = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._roomId = wrapper.readInt();
        this._isOwner = wrapper.readBoolean();

        return true;
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    public get isOwner(): boolean
    {
        return this._isOwner;
    }
}
