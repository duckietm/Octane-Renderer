import { IMessageComposer } from '@octane/api';

export class GetBadgePointLimitsComposer implements IMessageComposer<ConstructorParameters<typeof GetBadgePointLimitsComposer>>
{
    private _data: ConstructorParameters<typeof GetBadgePointLimitsComposer> | null;

    constructor()
    {
        this._data = [ ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetBadgePointLimitsComposer is disposed');

        return this._data;
    }
}
