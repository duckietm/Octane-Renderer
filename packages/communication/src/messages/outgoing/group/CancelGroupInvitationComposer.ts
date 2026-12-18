import { IMessageComposer } from '@octane/api';

/** A group manager cancels a pending invitation (AIR 2411): int groupId, int invitationId. The server answers 2354 action 2. */
export class CancelGroupInvitationComposer implements IMessageComposer<[number, number]>
{
    private _data: [number, number] | null;

    constructor(groupId: number, invitationId: number)
    {
        this._data = [ groupId, invitationId ];
    }

    public getMessageArray(): [number, number]
    {
        if(this._data === null) throw new Error('CancelGroupInvitationComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
