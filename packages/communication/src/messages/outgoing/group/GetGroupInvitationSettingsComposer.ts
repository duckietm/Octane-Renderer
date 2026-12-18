import { IMessageComposer } from '@octane/api';

/** Asks the player's group invitation setting (AIR 2755, custom id 9500, no fields). The server answers 3946. */
export class GetGroupInvitationSettingsComposer implements IMessageComposer<[]>
{
    public getMessageArray(): []
    {
        return [];
    }

    public dispose(): void
    {
        return;
    }
}
