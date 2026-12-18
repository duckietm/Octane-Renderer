import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class CameraSnapshotMessageParser implements IMessageParser
{
    private _roomType: string = '';
    private _roomId: number = -1;

    public flush(): boolean
    {
        this._roomType = '';
        this._roomId = -1;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._roomType = wrapper.readString();
        this._roomId = wrapper.readInt();

        return true;
    }

    public get roomType(): string
    {
        return this._roomType;
    }

    public get roomId(): number
    {
        return this._roomId;
    }
}
