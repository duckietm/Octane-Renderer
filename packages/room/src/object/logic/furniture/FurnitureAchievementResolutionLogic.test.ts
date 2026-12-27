import { ObjectDataUpdateMessage } from '../../../messages';
import { StringDataType } from '@octane/api';
import { describe, expect, it, vi } from 'vitest';
import { FurnitureAchievementResolutionLogic } from './FurnitureAchievementResolutionLogic';

const badgesAskedFor = (badgeCode: string): string[] =>
{
    const asked: string[] = [];
    const logic = new FurnitureAchievementResolutionLogic();
    const model = { setValue: vi.fn(), getValue: vi.fn() };
    const object = { model, getState: () => 0, setState: vi.fn() };

    Object.defineProperty(logic, 'object', { get: () => object });
    logic.eventDispatcher = { dispatchEvent: (event: { badgeId?: string }) => asked.push(event.badgeId ?? '') } as unknown as typeof logic.eventDispatcher;

    const data = new StringDataType();

    data.setValue(['0', badgeCode, 'ann', '1-1-2026']);
    logic.processUpdateMessage(new ObjectDataUpdateMessage(0, data));

    return asked;
};

describe('FurnitureAchievementResolutionLogic', () =>
{
    it('asks for no badge while no achievement is chosen', () =>
    {
        expect(badgesAskedFor('ACH_0')).toEqual([]);
        expect(badgesAskedFor('ACH_Login2')).toEqual(['ACH_Login2']);
    });
});
