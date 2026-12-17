import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { CallForHelpCategoryData } from './CallForHelpCategoryData';

export class CfhTopicsInitMessageParser implements IMessageParser
{
    private _callForHelpCategories: CallForHelpCategoryData[] = [];

    public flush(): boolean
    {
        this._callForHelpCategories = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._callForHelpCategories = [];

        let count = wrapper.readInt();

        while(count > 0)
        {
            this._callForHelpCategories.push(new CallForHelpCategoryData(wrapper));

            count--;
        }

        return true;
    }

    public get callForHelpCategories(): CallForHelpCategoryData[]
    {
        return this._callForHelpCategories;
    }
}
