import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class GameInviteMessageParser implements IMessageParser
{
    private _gameTypeId: number = 0;
    private _inviterId: number = 0;

    public flush(): boolean
    {
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._gameTypeId = wrapper.readInt();
        this._inviterId = wrapper.readInt();

        return true;
    }

    public get gameTypeId():number
    {
        return this._gameTypeId;
    }

    public get inviterId():number
    {
        return this._inviterId;
    }
}
