import { IAssetData, RoomObjectVariable } from '@octane/api';
import { GetConfiguration } from '@octane/configuration';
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

/**
 * The currencies a word of a furni name can name, as the server's `seasonal.currency.names` and
 * `seasonal.currency.<name>` settings number them. A hotel adds its own with `credit.furni.currencies`.
 */
export const CREDIT_FURNI_CURRENCY_NAMES: Readonly<Record<string, number>> = { ducket: CREDIT_FURNI_DUCKETS, pixel: CREDIT_FURNI_DUCKETS, diamond: CREDIT_FURNI_DIAMONDS };

/** The built-in currency names with the hotel's `credit.furni.currencies` on top. */
export const configuredCurrencyNames = (): Record<string, number> =>
{
    let configured: unknown = null;

    try
    {
        configured = GetConfiguration().getValue<unknown>('credit.furni.currencies', null);
    }
    catch
    {
        configured = null;
    }

    const names: Record<string, number> = { ...CREDIT_FURNI_CURRENCY_NAMES };

    if(configured && (typeof configured === 'object') && !Array.isArray(configured))
    {
        for(const [ name, type ] of Object.entries(configured as Record<string, unknown>))
        {
            if(Number.isInteger(type) && ((type as number) >= 0)) names[name.toLowerCase()] = type as number;
        }
    }

    return names;
};

const wholeNumber = (part: string | undefined): number | null =>
{
    if(!part || !/^\d+$/.test(part)) return null;

    const value = parseInt(part, 10);

    return Number.isSafeInteger(value) ? value : null;
};

/** Credits for a word with "credit" in it, else the currency whose name is the longest in the word. */
const currencyOfWord = (word: string, currencies: Readonly<Record<string, number>>): number | null =>
{
    if(word.includes('credit')) return CREDIT_FURNI_CREDITS;

    let found: string | null = null;

    for(const name of Object.keys(currencies))
    {
        if(name && word.includes(name) && ((found === null) || (name.length > found.length))) found = name;
    }

    return (found === null) ? null : currencies[found];
};

/** The server's `CreditFurni.namedCurrency`: `<prefix>_<amount>_<words>`, a word after the amount naming the currency. */
const namedCurrency = (parts: string[], currencies: Readonly<Record<string, number>>): ICreditFurniRedeem | null =>
{
    for(let index = 1; index < parts.length; index++)
    {
        const amount = wholeNumber(parts[index]);

        if((amount === null) || (amount <= 0) || (amount > 2147483647)) continue;

        for(let word = index + 1; word < parts.length; word++)
        {
            const currency = currencyOfWord(parts[word].toLowerCase(), currencies);

            if(currency !== null) return { currency, amount };
        }

        return null;
    }

    return null;
};

export class FurnitureCreditLogic extends FurnitureLogic
{
    /**
     * What the server pays for a furni, read from its type with the server's own rules
     * (`RedeemItemEvent`, `RedeemCommand`): `CF_<n>` and `CFC_<n>` credits, `PF_<n>` duckets,
     * `DF_<type>_<n>` points of that type, `CF_diamond_<n>` diamonds; any other type pays the currency a
     * word after its amount names (`BCL_1000_belcredits` credits, `XX_50_diamonds` diamonds). Null when
     * nothing in the type says what it pays.
     */
    public static redeemFromType(type: string | null | undefined, currencies: Readonly<Record<string, number>> = CREDIT_FURNI_CURRENCY_NAMES): ICreditFurniRedeem | null
    {
        if(!type) return null;

        const parts = type.split('_');
        const of = (currency: number | null, amount: number | null): ICreditFurniRedeem | null =>
            ((currency === null) || (amount === null)) ? null : { currency, amount };

        if((type.startsWith('CF_') || type.startsWith('CFC_')) && !type.includes('_diamond_')) return of(CREDIT_FURNI_CREDITS, wholeNumber(parts[1]));
        if(type.startsWith('PF_')) return of(CREDIT_FURNI_DUCKETS, wholeNumber(parts[1]));
        if(type.startsWith('DF_')) return of(wholeNumber(parts[1]), wholeNumber(parts[2]));
        if(type.startsWith('CF_diamond_')) return of(CREDIT_FURNI_DIAMONDS, wholeNumber(parts[2]));
        if(type.startsWith('CF_') || type.startsWith('CFC_')) return null;

        return namedCurrency(parts, currencies);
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

        if(!this.object) return;

        // The server pays by the type's name, so its amount and currency win; the asset's own value
        // only stands in, as credits, for a type the name rules do not cover.
        const redeem = FurnitureCreditLogic.redeemFromType(this.object.type, configuredCurrencyNames());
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
