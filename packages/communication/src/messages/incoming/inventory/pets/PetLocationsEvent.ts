import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { PetLocationsParser } from '../../../parser';

export class PetLocationsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, PetLocationsParser);
    }

    public getParser(): PetLocationsParser
    {
        return this.parser as PetLocationsParser;
    }
}
