import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { WiredActionDefinition } from './WiredActionDefinition';

export class WiredFurniActionParser implements IMessageParser
{
    private _definition: WiredActionDefinition | null = null;

    public flush(): boolean
    {
        this._definition = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._definition = new WiredActionDefinition(wrapper);

        return true;
    }

    public get definition(): WiredActionDefinition | null
    {
        return this._definition;
    }
}
