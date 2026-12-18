import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { WiredFurniContextMenuParser } from '../../parser';

export class WiredFurniContextMenuEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, WiredFurniContextMenuParser);
    }

    public getParser(): WiredFurniContextMenuParser
    {
        return this.parser as WiredFurniContextMenuParser;
    }
}
