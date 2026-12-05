import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { NameChangeBoughtParser } from '../../parser';

export class NameChangeBoughtEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, NameChangeBoughtParser);
    }

    public getParser(): NameChangeBoughtParser
    {
        return this.parser as NameChangeBoughtParser;
    }
}
