import { IMessageComposer } from '@octane/api';

export class FurniEditorRevertFurnidataComposer implements IMessageComposer<ConstructorParameters<typeof FurniEditorRevertFurnidataComposer>>
{
    private _data: ConstructorParameters<typeof FurniEditorRevertFurnidataComposer> | null;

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
        if(this._data === null) throw new Error('FurniEditorRevertFurnidataComposer is disposed');

        return this._data;
    }
}
