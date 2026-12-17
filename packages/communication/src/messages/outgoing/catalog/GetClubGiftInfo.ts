import { IMessageComposer } from '@octane/api';

export class GetClubGiftInfo implements IMessageComposer<ConstructorParameters<typeof GetClubGiftInfo>>
{
    private _data: ConstructorParameters<typeof GetClubGiftInfo> | null;

    constructor()
    {
        this._data = [];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetClubGiftInfo is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
