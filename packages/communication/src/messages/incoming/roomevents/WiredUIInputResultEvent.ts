import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { WiredUIInputResultParser } from '../../parser';

export class WiredUIInputResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, WiredUIInputResultParser);
    }

    public getParser(): WiredUIInputResultParser
    {
        return this.parser as WiredUIInputResultParser;
    }
}
