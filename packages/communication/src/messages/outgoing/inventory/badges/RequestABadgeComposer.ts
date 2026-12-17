import { IMessageComposer } from '@octane/api';

export class RequestABadgeComposer implements IMessageComposer<ConstructorParameters<typeof RequestABadgeComposer>>
{
    private _data: ConstructorParameters<typeof RequestABadgeComposer> | null;

    constructor(requestCode: string)
    {
        this._data = [ requestCode ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('RequestABadgeComposer is disposed');

        return this._data;
    }
}
