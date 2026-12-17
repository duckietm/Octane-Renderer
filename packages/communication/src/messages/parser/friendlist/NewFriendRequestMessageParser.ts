import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { FriendRequestData } from './FriendRequestData';

export class NewFriendRequestParser implements IMessageParser
{
    private _request: FriendRequestData | null = null;

    public flush(): boolean
    {
        this._request = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._request = new FriendRequestData(wrapper);

        return true;
    }

    public get request(): FriendRequestData | null
    {
        return this._request;
    }
}
