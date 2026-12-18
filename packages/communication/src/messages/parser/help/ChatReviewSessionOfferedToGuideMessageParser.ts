import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class ChatReviewSessionOfferedToGuideMessageParser implements IMessageParser
{
    private _acceptanceTimeout: number = -1;

    flush(): boolean
    {
        this._acceptanceTimeout = -1;
        return true;
    }

    parse(wrapper: IMessageDataWrapper): boolean
    {
        this._acceptanceTimeout = wrapper.readInt();
        return true;
    }

    public get acceptanceTimeout(): number
    {
        return this._acceptanceTimeout;
    }
}
