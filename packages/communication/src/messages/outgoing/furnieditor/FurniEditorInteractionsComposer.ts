import { IMessageComposer } from '@octane/api';

export class FurniEditorInteractionsComposer implements IMessageComposer<ConstructorParameters<typeof FurniEditorInteractionsComposer>>
{
    private _data: ConstructorParameters<typeof FurniEditorInteractionsComposer> | null;

    constructor()
    {
        this._data = [];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('FurniEditorInteractionsComposer is disposed');

        return this._data;
    }
}
