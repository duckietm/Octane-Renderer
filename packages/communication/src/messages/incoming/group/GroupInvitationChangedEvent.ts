import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { GroupInvitationChangedParser } from '../../parser';

export class GroupInvitationChangedEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GroupInvitationChangedParser);
    }

    public getParser(): GroupInvitationChangedParser
    {
        return this.parser as GroupInvitationChangedParser;
    }
}
