import { IMessageComposer } from '@octane/api';

export class AvatarEffectActivatedComposer implements IMessageComposer<ConstructorParameters<typeof AvatarEffectActivatedComposer>>
{
    private _data: ConstructorParameters<typeof AvatarEffectActivatedComposer> | null;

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
        if(this._data === null) throw new Error('AvatarEffectActivatedComposer is disposed');

        return this._data;
    }
}
