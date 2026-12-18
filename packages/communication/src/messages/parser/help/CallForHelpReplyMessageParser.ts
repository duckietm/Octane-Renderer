import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class CallForHelpReplyMessageParser implements IMessageParser
{
    private _message: string = '';

    flush(): boolean
    {
        this._message = '';
        return true;
    }

    parse(wrapper: IMessageDataWrapper): boolean
    {
        this._message = wrapper.readString();
        return true;
    }

    public get message(): string
    {
        return this._message;
    }
}
