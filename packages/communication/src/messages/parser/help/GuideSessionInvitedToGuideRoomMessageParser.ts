import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class GuideSessionInvitedToGuideRoomMessageParser implements IMessageParser
{
    private _roomId: number = 0;
    private _roomName: string = '';

    public flush(): boolean
    {
        this._roomId = 0;
        this._roomName = '';

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._roomId = wrapper.readInt();
        this._roomName = wrapper.readString();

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
}
