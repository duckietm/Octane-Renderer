import { IMessageComposer } from '@octane/api';

/** The guide advertisement of the talent track was answered (AIR 2084): both of its buttons report it as read. */
export class GuideAdvertisementReadMessageComposer implements IMessageComposer<ConstructorParameters<typeof GuideAdvertisementReadMessageComposer>>
{
    private _data: ConstructorParameters<typeof GuideAdvertisementReadMessageComposer>;

    constructor()
    {
        this._data = [];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
