import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { WiredUIDataParser } from '../../parser';

export class WiredUIConfigurationEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, WiredUIDataParser);
    }

    public getParser(): WiredUIDataParser
    {
        return this.parser as WiredUIDataParser;
    }
}
