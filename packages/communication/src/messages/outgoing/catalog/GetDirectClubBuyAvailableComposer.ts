import { IMessageComposer } from '@octane/api';

export class GetDirectClubBuyAvailableComposer implements IMessageComposer<ConstructorParameters<typeof GetDirectClubBuyAvailableComposer>>
{
    private _data: ConstructorParameters<typeof GetDirectClubBuyAvailableComposer> | null;

    constructor(days: number)
    {
        this._data = [days];
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetDirectClubBuyAvailableComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
