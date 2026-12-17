import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class NewConsoleMessageParser implements IMessageParser
{
    private _senderId: number = 0;
    private _messageText: string = '';
    private _secondsSinceSent: number = 0;
    private _extraData: string | null = null;

    public flush(): boolean
    {
        this._senderId = 0;
        this._messageText = '';
        this._secondsSinceSent = 0;
        this._extraData = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._senderId = wrapper.readInt();
        this._messageText = wrapper.readString();
        this._secondsSinceSent = wrapper.readInt();

        if(wrapper.bytesAvailable)
        {
            this._extraData = wrapper.readString();
        }

        return true;
    }

    public get senderId(): number
    {
        return this._senderId;
    }

    public get messageText(): string
    {
        return this._messageText;
    }

    public get secondsSinceSent(): number
    {
        return this._secondsSinceSent;
    }

    public get extraData(): string | null
    {
        return this._extraData;
    }
}
