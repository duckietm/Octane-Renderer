import { IMessageComposer } from '@octane/api';

export class SetDisplayOrderComposer implements IMessageComposer<ConstructorParameters<typeof SetDisplayOrderComposer>>
{
    private _data: ConstructorParameters<typeof SetDisplayOrderComposer> | null;

    constructor(displayOrder: string)
    {
        this._data = [ displayOrder ];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('SetDisplayOrderComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
