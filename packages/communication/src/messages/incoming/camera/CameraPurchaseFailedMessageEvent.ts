import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { CameraPurchaseFailedMessageParser } from '../../parser';

export class CameraPurchaseFailedMessageEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, CameraPurchaseFailedMessageParser);
    }

    public getParser(): CameraPurchaseFailedMessageParser
    {
        return this.parser as CameraPurchaseFailedMessageParser;
    }
}
