import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class Game2InArenaQueueMessageParser implements IMessageParser
{
    private _position: number = -1;

    public flush(): boolean
    {
        this._position = -1;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._position = wrapper.readInt();

        return true;
    }

    public get position(): number
    {
        return this._position;
    }
}
