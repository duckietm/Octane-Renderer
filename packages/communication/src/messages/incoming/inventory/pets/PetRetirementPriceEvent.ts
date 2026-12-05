import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { PetRetirementPriceParser } from '../../../parser';

export class PetRetirementPriceEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, PetRetirementPriceParser);
    }

    public getParser(): PetRetirementPriceParser
    {
        return this.parser as PetRetirementPriceParser;
    }
}
