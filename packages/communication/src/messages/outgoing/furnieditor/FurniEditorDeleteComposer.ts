import { IMessageComposer } from '@octane/api';

export class FurniEditorDeleteComposer implements IMessageComposer<ConstructorParameters<typeof FurniEditorDeleteComposer>>
{
    private _data: ConstructorParameters<typeof FurniEditorDeleteComposer> | null;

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
        if(this._data === null) throw new Error('FurniEditorDeleteComposer is disposed');

        return this._data;
    }
}
