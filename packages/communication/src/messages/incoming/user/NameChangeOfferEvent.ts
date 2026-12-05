import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { NameChangeOfferParser } from '../../parser';

export class NameChangeOfferEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, NameChangeOfferParser);
    }

    public getParser(): NameChangeOfferParser
    {
        return this.parser as NameChangeOfferParser;
    }
}
