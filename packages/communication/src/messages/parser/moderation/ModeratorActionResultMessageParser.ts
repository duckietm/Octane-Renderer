import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class ModeratorActionResultMessageParser implements IMessageParser
{
    private _userId: number = -1;
    private _success: boolean = false;

    public flush(): boolean
    {
        this._userId = -1;
        this._success = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        this._userId = wrapper.readInt();
        this._success = wrapper.readBoolean();
        return true;
    }

    public get userId(): number
    {
        return this._userId;
    }

    public get success(): boolean
    {
        return this._success;
    }
}
