import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { WiredSamplePlayParser } from '../../parser';

export class WiredSamplePlayEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, WiredSamplePlayParser);
    }

    public getParser(): WiredSamplePlayParser
    {
        return this.parser as WiredSamplePlayParser;
    }
}
