import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { FurniRoomPickedUpParser } from '../../../parser';

export class FurniRoomPickedUpEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, FurniRoomPickedUpParser);
    }

    public getParser(): FurniRoomPickedUpParser
    {
        return this.parser as FurniRoomPickedUpParser;
    }
}
