import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class MessengerMessageAckParser implements IMessageParser
{
    private _confirmationId: number = 0;
    private _conversationId: number = 0;
    private _messageId: number = 0;
    private _createdAt: number = 0;
    private _filteredForUserId: number = 0;
    private _typedText: string = '';
    private _filteredText: string = '';

    public flush(): boolean
    {
        this._confirmationId = 0;
        this._conversationId = 0;
        this._messageId = 0;
        this._createdAt = 0;
        this._filteredForUserId = 0;
        this._typedText = '';
        this._filteredText = '';

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._confirmationId = wrapper.readInt();
        this._conversationId = wrapper.readInt();
        this._messageId = wrapper.readInt();
        this._createdAt = wrapper.readInt();

        if(!wrapper.bytesAvailable) return true;

        this._filteredForUserId = wrapper.readInt();
        this._typedText = wrapper.readString();
        this._filteredText = wrapper.readString();

        return true;
    }

    public get confirmationId(): number
    {
        return this._confirmationId;
    }

    public get conversationId(): number
    {
        return this._conversationId;
    }

    public get messageId(): number
    {
        return this._messageId;
    }

    public get createdAt(): number
    {
        return this._createdAt;
    }

    /** The friend a console line went to whose text the hotel's word filter changed; 0 for an ordinary confirmation. */
    public get filteredForUserId(): number
    {
        return this._filteredForUserId;
    }

    public get typedText(): string
    {
        return this._typedText;
    }

    public get filteredText(): string
    {
        return this._filteredText;
    }
}
