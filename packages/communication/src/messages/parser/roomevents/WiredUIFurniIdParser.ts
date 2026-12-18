import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** Wired UI open configuration (2991) and close (1873): the UI furni's id. */
export class WiredUIFurniIdParser implements IMessageParser
{
    private _furniId: number = 0;

    public flush(): boolean
    {
        this._furniId = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._furniId = wrapper.readInt();

        return true;
    }

    public get furniId(): number
    {
        return this._furniId;
    }
}
