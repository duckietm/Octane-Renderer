import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { UserChatlogData } from './UserChatlogData';

export class UserChatlogMessageParser implements IMessageParser
{
    private _data: UserChatlogData | null = null;

    public flush(): boolean
    {
        this._data = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._data = new UserChatlogData(wrapper);

        return true;
    }

    public get data(): UserChatlogData | null
    {
        return this._data;
    }
}
