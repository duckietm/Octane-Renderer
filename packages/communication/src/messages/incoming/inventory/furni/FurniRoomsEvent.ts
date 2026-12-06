import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { FurniRoomsParser } from '../../../parser';

export class FurniRoomsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, FurniRoomsParser);
    }

    public getParser(): FurniRoomsParser
    {
        return this.parser as FurniRoomsParser;
    }
}
