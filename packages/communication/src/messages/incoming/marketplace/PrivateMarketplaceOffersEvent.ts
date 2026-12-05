import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { PrivateMarketplaceOffersParser } from '../../parser';

export class PrivateMarketplaceOffersEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, PrivateMarketplaceOffersParser);
    }

    public getParser(): PrivateMarketplaceOffersParser
    {
        return this.parser as PrivateMarketplaceOffersParser;
    }
}
