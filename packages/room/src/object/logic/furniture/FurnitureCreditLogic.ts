import { IAssetData, RoomObjectVariable } from '@octane/api';
import { RoomObjectWidgetRequestEvent } from '@octane/events';
import { FurnitureLogic } from './FurnitureLogic';

/** Activity point types, as the server numbers the currency of a redeemed furni. */
export const CREDIT_FURNI_CREDITS = -1;
export const CREDIT_FURNI_DUCKETS = 0;
export const CREDIT_FURNI_DIAMONDS = 5;

export interface ICreditFurniRedeem
{
    currency: number;
    amount: number;
}

const wholeNumber = (part: string | undefined): number | null =>
{
    if(!part || !/^\d+$/.test(part)) return null;

    const value = parseInt(part, 10);

    return Number.isSafeInteger(value) ? value : null;
};

export class FurnitureCreditLogic extends FurnitureLogic
{
    /**
     * What the server pays for a furni, read from its type with the server's own rules
     * (`RedeemItemEvent`, `RedeemCommand`): `CF_<n>` and `CFC_<n>` credits, `PF_<n>` duckets,
     * `DF_<type>_<n>` points of that type, `CF_diamond_<n>` diamonds. Null for any other type.
     */
    public static redeemFromType(type: string): ICreditFurniRedeem | null
    {
        if(!type) return null;

        const parts = type.split('_');
        const of = (currency: number | null, amount: number | null): ICreditFurniRedeem | null =>
            ((currency === null) || (amount === null)) ? null : { currency, amount };

        if((type.startsWith('CF_') || type.startsWith('CFC_')) && !type.includes('_diamond_')) return of(CREDIT_FURNI_CREDITS, wholeNumber(parts[1]));
        if(type.startsWith('PF_')) return of(CREDIT_FURNI_DUCKETS, wholeNumber(parts[1]));
        if(type.startsWith('DF_')) return of(wholeNumber(parts[1]), wholeNumber(parts[2]));
        if(type.startsWith('CF_diamond_')) return of(CREDIT_FURNI_DIAMONDS, wholeNumber(parts[2]));

        return null;
    }

    /** The credits a `CF_` / `CFC_` furni pays; null for a type that pays another currency or none. */
    public static creditValueFromType(type: string): number | null
    {
        const redeem = FurnitureCreditLogic.redeemFromType(type);

        return (redeem && (redeem.currency === CREDIT_FURNI_CREDITS)) ? redeem.amount : null;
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

        // The server pays by the type's name, so its amount and currency win; the asset's own value
        // only stands in, as credits, for a type the name rules do not cover.
        const redeem = FurnitureCreditLogic.redeemFromType(this.object?.type);
        const assetValue = parseInt(asset?.logic?.credits ?? '', 10);

        this.object.model.setValue(RoomObjectVariable.FURNITURE_CREDIT_VALUE, redeem ? redeem.amount : (Number.isFinite(assetValue) ? assetValue : 0));
        this.object.model.setValue(RoomObjectVariable.FURNITURE_CREDIT_CURRENCY, redeem ? redeem.currency : CREDIT_FURNI_CREDITS);
    }

    public useObject(): void
    {
        if(!this.object || !this.eventDispatcher) return;

        this.eventDispatcher.dispatchEvent(new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.CREDITFURNI, this.object));

        super.useObject();
    }
}
