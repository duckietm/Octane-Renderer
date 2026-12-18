import { IMessageComposer } from '@octane/api';

export class OpenCampaignCalendarDoorComposer implements IMessageComposer<ConstructorParameters<typeof OpenCampaignCalendarDoorComposer>>
{
    private _data: ConstructorParameters<typeof OpenCampaignCalendarDoorComposer> | null;

    constructor(campaignName: string, doorId: number)
    {
        this._data = [campaignName, doorId];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('OpenCampaignCalendarDoorComposer is disposed');

        return this._data;
    }
}
