import { IMessageComposer } from '@octane/api';

/** Wired UI input (1372): int furniId, int requestId, string inputName, string value. */
export class WiredUIInputComposer implements IMessageComposer<[number, number, string, string]>
{
    private _data: [number, number, string, string] | null;

    constructor(furniId: number, requestId: number, inputName: string, value: string)
    {
        this._data = [ furniId, requestId, inputName, value ];
    }

    public getMessageArray(): [number, number, string, string]
    {
        if(this._data === null) throw new Error('WiredUIInputComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
