import { IMessageComposer } from '@octane/api';

type UserSettingsSoundPayload = [ number, number, number, number? ];

/**
 * Saves the volumes (0-100). The WIRED volume is an optional 4th int: left out when not given, so a server that reads
 * three volumes keeps working. (`volumeWired?` + the trailing push is the shape the packet contract extractor reads
 * as an optional tail.)
 */
export class UserSettingsSoundComposer implements IMessageComposer<UserSettingsSoundPayload>
{
    private _data: UserSettingsSoundPayload;

    constructor(volumeSystem: number, volumeFurni: number, volumeTrax: number, volumeWired?: number)
    {
        this._data = [ volumeSystem, volumeFurni, volumeTrax ];

        if(volumeWired !== undefined) this._data.push(volumeWired);
    }

    public getMessageArray(): UserSettingsSoundPayload
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
