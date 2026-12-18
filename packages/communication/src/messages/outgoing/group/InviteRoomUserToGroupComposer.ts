import { IMessageComposer } from '@octane/api';

/** Invites a user of the current room to the room's group (AIR 1451): int userId (web id). The server answers 2326. */
export class InviteRoomUserToGroupComposer implements IMessageComposer<[number]>
{
    private _data: [number] | null;

    constructor(userId: number)
    {
        this._data = [ userId ];
    }

    public getMessageArray(): [number]
    {
        if(this._data === null) throw new Error('InviteRoomUserToGroupComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
