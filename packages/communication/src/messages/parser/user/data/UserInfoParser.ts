import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { UserInfoDataParser } from './UserInfoDataParser';

export class UserInfoParser implements IMessageParser
{
    private _userInfo: UserInfoDataParser | null = null;

    public flush(): boolean
    {
        this._userInfo = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._userInfo = new UserInfoDataParser(wrapper);

        if(!this._userInfo) return false;

        return true;
    }

    public get userInfo(): UserInfoDataParser | null
    {
        return this._userInfo;
    }
}
