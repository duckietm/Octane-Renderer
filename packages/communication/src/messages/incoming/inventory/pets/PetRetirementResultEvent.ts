import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { PetRetirementResultParser } from '../../../parser';

export class PetRetirementResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, PetRetirementResultParser);
    }

    public getParser(): PetRetirementResultParser
    {
        return this.parser as PetRetirementResultParser;
    }
}
