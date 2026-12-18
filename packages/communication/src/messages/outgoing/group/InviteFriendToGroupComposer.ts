import { IMessageComposer } from '@octane/api';

/** Invites a friend to a group the player owns or manages (AIR 2711): int groupId, int userId. The server answers 2326. */
export class InviteFriendToGroupComposer implements IMessageComposer<[number, number]>
{
    private _data: [number, number] | null;

    constructor(groupId: number, userId: number)
    {
        this._data = [ groupId, userId ];
    }

    public getMessageArray(): [number, number]
    {
        if(this._data === null) throw new Error('InviteFriendToGroupComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
