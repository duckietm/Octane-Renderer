import { IAssetData, RoomObjectVariable } from '@octane/api';
import { RoomObjectWidgetRequestEvent } from '@octane/events';
import { FurnitureLogic } from './FurnitureLogic';

export class FurnitureCreditLogic extends FurnitureLogic
{
    /**
     * What the server pays for a credit furni: the number after `CF_` or `CFC_` in its type
     * (`CFC_200_moneybag` is worth 200). Null when the type carries no such number, as for
     * `CF_diamond_<amount>`, which pays diamonds.
     */
    public static creditValueFromType(type: string): number | null
    {
        if(!type || type.includes('_diamond_')) return null;

        const match = type.match(/^CFC?_(\d+)(?:_|$)/);

        if(!match) return null;

        const value = parseInt(match[1], 10);

        return Number.isSafeInteger(value) ? value : null;
    }

    public getEventTypes(): string[]
    {
        const types = [
            RoomObjectWidgetRequestEvent.CREDITFURNI
        ];

        return this.mergeTypes(super.getEventTypes(), types);
    }

    public initialize(asset: IAssetData): void
    {
        super.initialize(asset);

        // The server pays by the type's name, so that number wins; the asset's own value only
        // stands in for a type that carries none. Many converted assets lack it or disagree.
        let creditValue = FurnitureCreditLogic.creditValueFromType(this.object?.type);

        if(creditValue === null)
        {
            const assetValue = parseInt(asset?.logic?.credits ?? '', 10);

            creditValue = Number.isFinite(assetValue) ? assetValue : 0;
        }

        this.object.model.setValue(RoomObjectVariable.FURNITURE_CREDIT_VALUE, creditValue);
    }

    public useObject(): void
    {
        if(!this.object || !this.eventDispatcher) return;

        this.eventDispatcher.dispatchEvent(new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.CREDITFURNI, this.object));

        super.useObject();
    }
}
