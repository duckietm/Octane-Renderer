import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class TradingOpenParser implements IMessageParser
{
    private _userId: number = -1;
    private _userCanTrade: boolean = false;
    private _otherUserId: number = -1;
    private _otherUserCanTrade: boolean = false;

    public flush(): boolean
    {
        this._userId = -1;
        this._userCanTrade = false;
        this._otherUserId = -1;
        this._otherUserCanTrade = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._userId = wrapper.readInt();
        this._userCanTrade = (wrapper.readInt() === 1);
        this._otherUserId = wrapper.readInt();
        this._otherUserCanTrade = (wrapper.readInt() === 1);

        return true;
    }

    public get userID(): number
    {
        return this._userId;
    }

    public get userCanTrade(): boolean
    {
        return this._userCanTrade;
    }

    public get otherUserID(): number
    {
        return this._otherUserId;
    }

    public get otherUserCanTrade(): boolean
    {
        return this._otherUserCanTrade;
    }
}
