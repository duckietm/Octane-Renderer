import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { WornCollectiblesParser } from '../../parser';

export class WornCollectiblesEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, WornCollectiblesParser);
    }

    public getParser(): WornCollectiblesParser
    {
        return this.parser as WornCollectiblesParser;
    }
}
