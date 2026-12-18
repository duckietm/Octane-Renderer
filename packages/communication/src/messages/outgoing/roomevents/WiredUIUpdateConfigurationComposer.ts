import { IMessageComposer } from '@octane/api';
import { WiredUIData, WiredUIMessageValue } from '../../parser/roomevents/WiredUIData';

/** Wired UI configuration save (2196): one `WiredUIData` in its wire layout (type as a SHORT). */
export class WiredUIUpdateConfigurationComposer implements IMessageComposer<WiredUIMessageValue[]>
{
    private _data: WiredUIMessageValue[] | null;

    constructor(data: WiredUIData)
    {
        this._data = data.toMessageArray();
    }

    public getMessageArray(): WiredUIMessageValue[]
    {
        if(this._data === null) throw new Error('WiredUIUpdateConfigurationComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
