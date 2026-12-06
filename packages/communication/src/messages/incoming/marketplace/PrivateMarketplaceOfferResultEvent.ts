import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { PrivateMarketplaceOfferResultParser } from '../../parser';

export class PrivateMarketplaceOfferResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, PrivateMarketplaceOfferResultParser);
    }

    public getParser(): PrivateMarketplaceOfferResultParser
    {
        return this.parser as PrivateMarketplaceOfferResultParser;
    }
}
