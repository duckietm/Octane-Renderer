import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class GuideSessionMessageMessageParser implements IMessageParser
{
    private _chatMessage: string = '';
    private _senderId: number = 0;

    public flush(): boolean
    {
        this._chatMessage = '';
        this._senderId = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._chatMessage = wrapper.readString();
        this._senderId = wrapper.readInt();

        return true;
    }

    public get chatMessage(): string
    {
        return this._chatMessage;
    }

    public get senderId(): number
    {
        return this._senderId;
    }
}
