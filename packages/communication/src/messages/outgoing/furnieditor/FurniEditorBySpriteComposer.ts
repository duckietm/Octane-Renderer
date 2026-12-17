import { IMessageComposer } from '@octane/api';

export class FurniEditorBySpriteComposer implements IMessageComposer<ConstructorParameters<typeof FurniEditorBySpriteComposer>>
{
    private _data: ConstructorParameters<typeof FurniEditorBySpriteComposer> | null;

    constructor(spriteId: number)
    {
        this._data = [ spriteId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('FurniEditorBySpriteComposer is disposed');

        return this._data;
    }
}
