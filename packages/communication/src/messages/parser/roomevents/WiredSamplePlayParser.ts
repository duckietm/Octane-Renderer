import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** Official WIRED trax sample play (AIR 2303): the room it is for (-1 = any) and the trax sample id. */
export class WiredSamplePlayParser implements IMessageParser
{
    private _roomId: number = -1;
    private _sampleId: number = 0;

    public flush(): boolean
    {
        this._roomId = -1;
        this._sampleId = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._roomId = wrapper.readInt();
        this._sampleId = wrapper.readInt();

        return true;
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    public get sampleId(): number
    {
        return this._sampleId;
    }
}
