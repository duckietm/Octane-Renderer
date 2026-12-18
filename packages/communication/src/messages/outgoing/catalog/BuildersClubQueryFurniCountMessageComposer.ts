import { IMessageComposer } from '@octane/api';

export class BuildersClubQueryFurniCountMessageComposer implements IMessageComposer<ConstructorParameters<typeof BuildersClubQueryFurniCountMessageComposer>>
{
    private _data: ConstructorParameters<typeof BuildersClubQueryFurniCountMessageComposer> | null;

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
        if(this._data === null) throw new Error('BuildersClubQueryFurniCountMessageComposer is disposed');

        return this._data;
    }
}
