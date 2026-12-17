import { IRoomObjectModel, RoomObjectVariable } from '@octane/api';
import { RoomObjectRoomAdEvent } from '@octane/events';
import { HabboWebTools } from '@octane/utils';
import { FurnitureRoomBrandingLogic } from './FurnitureRoomBrandingLogic';

export class FurnitureRoomBillboardLogic extends FurnitureRoomBrandingLogic
{
    constructor()
    {
        super();

        this._hasClickUrl = true;
    }

    protected getAdClickUrl(model: IRoomObjectModel): string | null
    {
        return model.getValue<string>(RoomObjectVariable.FURNITURE_BRANDING_URL);
    }

    protected handleAdClick(objectId: number, objectType: string, clickUrl: string): void
    {
        if(clickUrl.indexOf('http') === 0)
        {
            HabboWebTools.openUntrustedWebPage(clickUrl);

            return;
        }

        if(this.eventDispatcher && this.object) this.eventDispatcher.dispatchEvent(new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK, this.object, '', clickUrl));
    }
}
