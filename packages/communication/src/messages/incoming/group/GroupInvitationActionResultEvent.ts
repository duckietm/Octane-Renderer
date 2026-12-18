import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { GroupInvitationActionResultParser } from '../../parser';

export class GroupInvitationActionResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GroupInvitationActionResultParser);
    }

    public getParser(): GroupInvitationActionResultParser
    {
        return this.parser as GroupInvitationActionResultParser;
    }
}
