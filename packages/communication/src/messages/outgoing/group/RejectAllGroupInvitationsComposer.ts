import { IMessageComposer } from '@octane/api';

/** Rejects every pending group invitation of the player (AIR 757, no fields). The server answers 2354 action 3. */
export class RejectAllGroupInvitationsComposer implements IMessageComposer<[]>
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
