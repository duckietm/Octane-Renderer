import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomUnitTypingParser implements IMessageParser
{
    private _unitId: number = 0;
    private _isTyping: boolean = false;

    public flush(): boolean
    {
        this._unitId = 0;
        this._isTyping = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._unitId = wrapper.readInt();
        this._isTyping = wrapper.readInt() === 1 ? true : false;

        return true;
    }

    public get unitId(): number
    {
        return this._unitId;
    }

    public get isTyping(): boolean
    {
        return this._isTyping;
    }
}
