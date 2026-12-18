import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { WiredUIFurniIdParser } from '../../parser';

export class WiredUIOpenConfigurationEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, WiredUIFurniIdParser);
    }

    public getParser(): WiredUIFurniIdParser
    {
        return this.parser as WiredUIFurniIdParser;
    }
}
