import { IMessageComposer } from '@octane/api';

export class TriggerHabbiconComposer implements IMessageComposer<ConstructorParameters<typeof TriggerHabbiconComposer>>
{
    private _data: ConstructorParameters<typeof TriggerHabbiconComposer> | null;

    constructor(habbiconId: number)
    {
        this._data = [habbiconId];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('TriggerHabbiconComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
