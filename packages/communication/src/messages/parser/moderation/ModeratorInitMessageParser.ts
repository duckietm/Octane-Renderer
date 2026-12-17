import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { ModeratorInitData } from './ModeratorInitData';

export class ModeratorInitMessageParser implements IMessageParser
{
    private _data: ModeratorInitData | null = null;
    public flush(): boolean
    {
        this._data = null;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        this._data = new ModeratorInitData(wrapper);
        return true;
    }

    public get data(): ModeratorInitData | null
    {
        return this._data;
    }
}
