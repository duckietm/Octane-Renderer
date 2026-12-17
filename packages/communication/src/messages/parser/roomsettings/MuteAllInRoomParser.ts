import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class MuteAllInRoomParser implements IMessageParser
{
    private _isMuted: boolean = false;

    public flush(): boolean
    {
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._isMuted = wrapper.readBoolean();

        return true;
    }

    public get isMuted(): boolean
    {
        return this._isMuted;
    }
}
