import { IMessageComposer } from '@octane/api';

export class FurniEditorDetailComposer implements IMessageComposer<ConstructorParameters<typeof FurniEditorDetailComposer>>
{
    private _data: ConstructorParameters<typeof FurniEditorDetailComposer> | null;

    constructor(id: number)
    {
        this._data = [ id ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('FurniEditorDetailComposer is disposed');

        return this._data;
    }
}
