import { IMessageComposer } from '@octane/api';

/** Asks for the editor's groups for the group membership trigger (AIR 1942, no fields); answered by WiredGroupsEvent. */
export class GetWiredGroupsComposer implements IMessageComposer<[]>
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
