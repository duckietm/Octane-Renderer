import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { PetRenameResultParser } from '../../../parser';

export class PetRenameResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, PetRenameResultParser);
    }

    public getParser(): PetRenameResultParser
    {
        return this.parser as PetRenameResultParser;
    }
}
