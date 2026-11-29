import { RoomObjectVariable } from '@octane/api';
import { describe, expect, it } from 'vitest';
import { CREDIT_FURNI_CREDITS, CREDIT_FURNI_CURRENCY_NAMES, CREDIT_FURNI_DIAMONDS, CREDIT_FURNI_DUCKETS, FurnitureCreditLogic } from './FurnitureCreditLogic';

const initialized = (type: string, credits?: string): Map<string, unknown> =>
{
    const values = new Map<string, unknown>();
    const logic = new FurnitureCreditLogic();
    const object = { type, model: { setValue: (key: string, value: unknown) => values.set(key, value), getValue: (key: string) => values.get(key) } };

    Object.defineProperty(logic, 'object', { get: () => object });
    logic.initialize({ logic: credits === undefined ? { model: {} } : { model: {}, credits } });

    return values;
};

const valueShownFor = (type: string, credits?: string): number => initialized(type, credits).get(RoomObjectVariable.FURNITURE_CREDIT_VALUE) as number;
const currencyFor = (type: string, credits?: string): number => initialized(type, credits).get(RoomObjectVariable.FURNITURE_CREDIT_CURRENCY) as number;

describe('FurnitureCreditLogic', () =>
{
    it('reads the value the server pays from the furni type', () =>
    {
        expect(FurnitureCreditLogic.creditValueFromType('CFC_200_moneybag')).toBe(200);
        expect(FurnitureCreditLogic.creditValueFromType('CF_15_bluenub')).toBe(15);
        expect(FurnitureCreditLogic.creditValueFromType('CF_50')).toBe(50);
        expect(FurnitureCreditLogic.creditValueFromType('CF_diamond_250')).toBeNull();
        expect(FurnitureCreditLogic.creditValueFromType('CFC_ddiamond_250')).toBeNull();
        expect(FurnitureCreditLogic.creditValueFromType('goldbar')).toBeNull();
        expect(FurnitureCreditLogic.creditValueFromType('')).toBeNull();
    });

    it('reads the amount and the currency with each of the server rules', () =>
    {
        expect(FurnitureCreditLogic.redeemFromType('CFC_200_moneybag')).toEqual({ currency: CREDIT_FURNI_CREDITS, amount: 200 });
        expect(FurnitureCreditLogic.redeemFromType('PF_100_ducketbag')).toEqual({ currency: CREDIT_FURNI_DUCKETS, amount: 100 });
        expect(FurnitureCreditLogic.redeemFromType('DF_101_50_purplechip')).toEqual({ currency: 101, amount: 50 });
        expect(FurnitureCreditLogic.redeemFromType('DF_5_25_diamodkese')).toEqual({ currency: CREDIT_FURNI_DIAMONDS, amount: 25 });
        expect(FurnitureCreditLogic.redeemFromType('CF_diamond_1000')).toEqual({ currency: CREDIT_FURNI_DIAMONDS, amount: 1000 });
        expect(FurnitureCreditLogic.redeemFromType('CF_diamond_100_')).toEqual({ currency: CREDIT_FURNI_DIAMONDS, amount: 100 });
        expect(FurnitureCreditLogic.redeemFromType('DF_100_moneytree')).toBeNull();
        expect(FurnitureCreditLogic.redeemFromType('LC_10_coin_gold')).toBeNull();
    });

    it('stores the currency beside the amount, credits when the name says nothing', () =>
    {
        expect(currencyFor('CF_diamond_1000', '1000')).toBe(CREDIT_FURNI_DIAMONDS);
        expect(currencyFor('PF_1_coin_ducket', '1')).toBe(CREDIT_FURNI_DUCKETS);
        expect(currencyFor('CF_10_goldbar', '10')).toBe(CREDIT_FURNI_CREDITS);
        expect(currencyFor('LC_10_coin_gold', '10')).toBe(CREDIT_FURNI_CREDITS);
        expect(valueShownFor('CF_diamond_1000', '7')).toBe(1000);
    });

    it('shows what the server pays even when the asset has no value or another one', () =>
    {
        expect(valueShownFor('CFC_200_moneybag')).toBe(200);
        expect(valueShownFor('CFC_1000000_rai', '500')).toBe(1000000);
    });

    it('falls back to the asset value for a type without a number, and to 0 without either', () =>
    {
        expect(valueShownFor('credit_furni_custom', '75')).toBe(75);
        expect(valueShownFor('credit_furni_custom')).toBe(0);
    });
    it('reads the currency a word after the amount names, for any other type', () =>
    {
        expect(FurnitureCreditLogic.redeemFromType('BCL_1000_belcredits')).toEqual({ currency: CREDIT_FURNI_CREDITS, amount: 1000 });
        expect(FurnitureCreditLogic.redeemFromType('XX_50_diamonds')).toEqual({ currency: CREDIT_FURNI_DIAMONDS, amount: 50 });
        expect(FurnitureCreditLogic.redeemFromType('XX_20_Duckets')).toEqual({ currency: CREDIT_FURNI_DUCKETS, amount: 20 });
        expect(FurnitureCreditLogic.redeemFromType('XX_15_pixel_bag')).toEqual({ currency: CREDIT_FURNI_DUCKETS, amount: 15 });
        expect(FurnitureCreditLogic.redeemFromType('XX_10_gold_shells', { ...CREDIT_FURNI_CURRENCY_NAMES, shell: 4 })).toEqual({ currency: 4, amount: 10 });
        expect(FurnitureCreditLogic.redeemFromType('XX_10_gold_shells')).toBeNull();
        expect(FurnitureCreditLogic.redeemFromType('BCL_500_goldb7r')).toBeNull();
        expect(FurnitureCreditLogic.redeemFromType('BCL_0_belcredits')).toBeNull();
        expect(FurnitureCreditLogic.redeemFromType('CFC_ddiamond_250')).toBeNull();
    });

    it('shows a belcredits furni as the credits its name says', () =>
    {
        expect(valueShownFor('BCL_1000_belcredits')).toBe(1000);
        expect(currencyFor('BCL_1000_belcredits')).toBe(CREDIT_FURNI_CREDITS);
    });
});
