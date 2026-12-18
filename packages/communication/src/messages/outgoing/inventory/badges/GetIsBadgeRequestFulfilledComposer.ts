import { IMessageComposer } from '@octane/api';

export class GetIsBadgeRequestFulfilledComposer implements IMessageComposer<ConstructorParameters<typeof GetIsBadgeRequestFulfilledComposer>>
{
    private _data: ConstructorParameters<typeof GetIsBadgeRequestFulfilledComposer> | null;

    constructor(badgeCode: string)
    {
        this._data = [ badgeCode ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('GetIsBadgeRequestFulfilledComposer is disposed');

        return this._data;
    }
}
