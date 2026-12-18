import { IMessageComposer } from '@octane/api';

export class AvatarEffectSelectedComposer implements IMessageComposer<ConstructorParameters<typeof AvatarEffectSelectedComposer>>
{
    private _data: ConstructorParameters<typeof AvatarEffectSelectedComposer> | null;

    constructor(type: number)
    {
        this._data = [ type ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('AvatarEffectSelectedComposer is disposed');

        return this._data;
    }
}
