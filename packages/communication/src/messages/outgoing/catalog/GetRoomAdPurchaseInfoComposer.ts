import { IMessageComposer } from '@octane/api';

export class GetRoomAdPurchaseInfoComposer implements IMessageComposer<ConstructorParameters<typeof GetRoomAdPurchaseInfoComposer>>
{
    private _data: ConstructorParameters<typeof GetRoomAdPurchaseInfoComposer> | null;

    constructor()
    {
        this._data = [];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetRoomAdPurchaseInfoComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
