import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { WiredGroupsParser } from '../../parser';

export class WiredGroupsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, WiredGroupsParser);
    }

    public getParser(): WiredGroupsParser
    {
        return this.parser as WiredGroupsParser;
    }
}
