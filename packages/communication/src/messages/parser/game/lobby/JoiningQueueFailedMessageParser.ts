import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class JoiningQueueFailedMessageParser implements IMessageParser
{
    public static readonly DUPLICATE_MACHINEID = 1;

    private _gameTypeId: number = 0;
    private _reason: number = 0;

    public flush(): boolean
    {
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._gameTypeId = wrapper.readInt();
        this._reason = wrapper.readInt();

        return true;
    }

    public get gameTypeId():number
    {
        return this._gameTypeId;
    }

    public get reason():number
    {
        return this._reason;
    }
}
