import { IMessageComposer } from '@octane/api';

/** Saves who may invite the player to a group (AIR 2041, custom id 9499): int mode (0 friends, 1 relationship, 2 nobody). The server answers 3946. */
export class SaveGroupInvitationSettingsComposer implements IMessageComposer<[number]>
{
    private _data: [number] | null;

    constructor(mode: number)
    {
        this._data = [ mode ];
    }

    public getMessageArray(): [number]
    {
        if(this._data === null) throw new Error('SaveGroupInvitationSettingsComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
