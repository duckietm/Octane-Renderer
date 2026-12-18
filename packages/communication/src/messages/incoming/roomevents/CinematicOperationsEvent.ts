import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { CinematicOperationsParser } from '../../parser';

export class CinematicOperationsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, CinematicOperationsParser);
    }

    public getParser(): CinematicOperationsParser
    {
        return this.parser as CinematicOperationsParser;
    }
}
