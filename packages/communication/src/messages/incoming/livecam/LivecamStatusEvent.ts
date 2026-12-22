import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { LivecamStatusParser } from '../../parser';

export class LivecamStatusEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, LivecamStatusParser);
    }

    public getParser(): LivecamStatusParser
    {
        return this.parser as LivecamStatusParser;
    }
}
