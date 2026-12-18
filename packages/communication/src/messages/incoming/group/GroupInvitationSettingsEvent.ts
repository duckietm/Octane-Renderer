import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { GroupInvitationSettingsParser } from '../../parser';

export class GroupInvitationSettingsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GroupInvitationSettingsParser);
    }

    public getParser(): GroupInvitationSettingsParser
    {
        return this.parser as GroupInvitationSettingsParser;
    }
}
