import { IMessageComposer } from '@octane/api';

/** Answers a group invitation (AIR 187): int invitationId, int answer (0 accept, 1 reject). */
export class RespondGroupInvitationComposer implements IMessageComposer<[number, number]>
{
    private _data: [number, number] | null;

    constructor(invitationId: number, answer: number)
    {
        this._data = [ invitationId, answer ];
    }

    public getMessageArray(): [number, number]
    {
        if(this._data === null) throw new Error('RespondGroupInvitationComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
