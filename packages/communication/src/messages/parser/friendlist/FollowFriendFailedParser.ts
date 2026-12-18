import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class FollowFriendFailedParser implements IMessageParser
{
    private _errorCode: number = 0;

    public flush(): boolean
    {
        this._errorCode = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._errorCode = wrapper.readInt();

        return true;
    }

    public get errorCode(): number
    {
        return this._errorCode;
    }
}
