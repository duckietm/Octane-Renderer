import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { CategoriesWithVisitorCountData } from './utils';

export class CategoriesWithVisitorCountParser implements IMessageParser
{
    private _data: CategoriesWithVisitorCountData | null = null;

    public flush(): boolean
    {
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._data = new CategoriesWithVisitorCountData(wrapper);

        return true;
    }

    public get data(): CategoriesWithVisitorCountData | null
    {
        return this._data;
    }
}
