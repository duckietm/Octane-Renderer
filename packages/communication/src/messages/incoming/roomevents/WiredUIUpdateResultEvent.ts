import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { WiredUIUpdateResultParser } from '../../parser';

export class WiredUIUpdateResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, WiredUIUpdateResultParser);
    }

    public getParser(): WiredUIUpdateResultParser
    {
        return this.parser as WiredUIUpdateResultParser;
    }
}
