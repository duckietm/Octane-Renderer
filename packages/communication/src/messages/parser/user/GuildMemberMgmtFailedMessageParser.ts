import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class GuildMemberMgmtFailedMessageParser implements IMessageParser
{
    private _guildId: number = -1;
    private _reason: number = -1;

    public flush(): boolean
    {
        this._guildId = -1;
        this._reason = -1;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._guildId = wrapper.readInt();
        this._reason = wrapper.readInt();

        return true;
    }

    public get guildId(): number
    {
        return this._guildId;
    }

    public get reason(): number
    {
        return this._reason;
    }
}
