import { IMessageComposer } from '@octane/api';

export class FurniEditorImportTextComposer implements IMessageComposer<ConstructorParameters<typeof FurniEditorImportTextComposer>>
{
    private _data: ConstructorParameters<typeof FurniEditorImportTextComposer> | null;

    constructor(itemId: number)
    {
        this._data = [ itemId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('FurniEditorImportTextComposer is disposed');

        return this._data;
    }
}
