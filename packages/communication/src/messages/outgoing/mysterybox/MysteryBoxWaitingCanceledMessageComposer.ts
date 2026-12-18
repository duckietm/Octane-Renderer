import { IMessageComposer } from '@octane/api';

export class MysteryBoxWaitingCanceledMessageComposer implements IMessageComposer<ConstructorParameters<typeof MysteryBoxWaitingCanceledMessageComposer>>
{
    private _data: ConstructorParameters<typeof MysteryBoxWaitingCanceledMessageComposer> | null;

    constructor(objectId: number)
    {
        this._data = [ objectId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('MysteryBoxWaitingCanceledMessageComposer is disposed');

        return this._data;
    }
}
