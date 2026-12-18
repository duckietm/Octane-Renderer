import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { GroupListResultParser } from '../../parser';

export class GroupListResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GroupListResultParser);
    }

    public getParser(): GroupListResultParser
    {
        return this.parser as GroupListResultParser;
    }
}
