import { IMessageComposer } from '@octane/api';

export class RoomRemovePaintComposer implements IMessageComposer<ConstructorParameters<typeof RoomRemovePaintComposer>>
{
    private _data: ConstructorParameters<typeof RoomRemovePaintComposer> | null;

    constructor(paintType: string)
    {
        this._data = [ paintType ];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('RoomRemovePaintComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
