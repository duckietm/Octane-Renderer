import { IMessageComposer } from '@octane/api';

export class GroupSavePreferencesComposer implements IMessageComposer<ConstructorParameters<typeof GroupSavePreferencesComposer>>
{
    private _data: ConstructorParameters<typeof GroupSavePreferencesComposer>;

    constructor(groupId: number, state: number, onlyAdminCanDecorate: number, forumEnabled: boolean, allowPrivateInvitations: boolean = false)
    {
        this._data = [groupId, state, onlyAdminCanDecorate, forumEnabled, allowPrivateInvitations];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
