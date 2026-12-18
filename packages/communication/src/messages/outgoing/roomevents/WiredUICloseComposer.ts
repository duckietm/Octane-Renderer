import { IMessageComposer } from '@octane/api';

/**
 * Wired UI close (727): the UI furni's id. AIR registers it but never sends it (a user closing a window is the input
 * `close` over 1372); the server treats it as that input.
 */
export class WiredUICloseComposer implements IMessageComposer<[number]>
{
    private _data: [number] | null;

    constructor(furniId: number)
    {
        this._data = [ furniId ];
    }

    public getMessageArray(): [number]
    {
        if(this._data === null) throw new Error('WiredUICloseComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
