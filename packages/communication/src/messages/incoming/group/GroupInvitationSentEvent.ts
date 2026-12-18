import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { GroupInvitationSentParser } from '../../parser';

export class GroupInvitationSentEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GroupInvitationSentParser);
    }

    public getParser(): GroupInvitationSentParser
    {
        return this.parser as GroupInvitationSentParser;
    }
}
