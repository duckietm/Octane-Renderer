import { IMessageComposer } from '@octane/api';

/** Wired UI configuration request (AIR 3257, ours 9487), the answer to 2991: the UI furni's id. */
export class WiredUIGetConfigurationComposer implements IMessageComposer<[number]>
{
    private _data: [number] | null;

    constructor(furniId: number)
    {
        this._data = [ furniId ];
    }

    public getMessageArray(): [number]
    {
        if(this._data === null) throw new Error('WiredUIGetConfigurationComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
