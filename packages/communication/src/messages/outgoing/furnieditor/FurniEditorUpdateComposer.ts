import { IMessageComposer } from '@octane/api';

export class FurniEditorUpdateComposer implements IMessageComposer<ConstructorParameters<typeof FurniEditorUpdateComposer>>
{
    private _data: ConstructorParameters<typeof FurniEditorUpdateComposer> | null;

    constructor(id: number, jsonFields: string)
    {
        this._data = [ id, jsonFields ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('FurniEditorUpdateComposer is disposed');

        return this._data;
    }
}
