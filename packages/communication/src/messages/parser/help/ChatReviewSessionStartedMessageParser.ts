import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class ChatReviewSessionStartedMessageParser implements IMessageParser
{
    private _votingTimeout: number = 0;
    private _chatRecord: string = '';

    flush(): boolean
    {
        return true;
    }

    parse(wrapper: IMessageDataWrapper): boolean
    {
        this._votingTimeout = wrapper.readInt();
        this._chatRecord = wrapper.readString();
        return true;
    }

    public get votingTimeout(): number
    {
        return this._votingTimeout;
    }

    public get chatRecord(): string
    {
        return this._chatRecord;
    }
}
