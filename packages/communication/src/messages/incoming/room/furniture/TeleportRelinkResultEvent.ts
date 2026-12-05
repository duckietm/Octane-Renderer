import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { TeleportRelinkResultParser } from '../../../parser';

export class TeleportRelinkResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, TeleportRelinkResultParser);
    }

    public getParser(): TeleportRelinkResultParser
    {
        return this.parser as TeleportRelinkResultParser;
    }
}
