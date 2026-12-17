import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomThumbnailUpdateResultMessageParser implements IMessageParser
{
    private _flatId: number = 0;
    private _resultCode: number = 0;

    flush(): boolean
    {
        return true;
    }

    parse(wrapper: IMessageDataWrapper): boolean
    {
        this._flatId = wrapper.readInt();
        this._resultCode = wrapper.readInt();
        return true;
    }

    public get flatId(): number
    {
        return this._flatId;
    }

    public get resultCode(): number
    {
        return this._resultCode;
    }

}
