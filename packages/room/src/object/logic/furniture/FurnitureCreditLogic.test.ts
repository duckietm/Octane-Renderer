import { RoomObjectVariable } from '@octane/api';
import { describe, expect, it } from 'vitest';
import { FurnitureCreditLogic } from './FurnitureCreditLogic';

const valueShownFor = (type: string, credits?: string): number =>
{
    const values = new Map<string, unknown>();
    const logic = new FurnitureCreditLogic();
    const object = { type, model: { setValue: (key: string, value: unknown) => values.set(key, value), getValue: (key: string) => values.get(key) } };

    Object.defineProperty(logic, 'object', { get: () => object });
    logic.initialize({ logic: credits === undefined ? { model: {} } : { model: {}, credits } });

    return values.get(RoomObjectVariable.FURNITURE_CREDIT_VALUE) as number;
};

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
});
