import { describe, expect, it } from 'vitest';
import { isDisplayOnlyNameChange } from './SessionDataManager';

describe('isDisplayOnlyNameChange', () =>
{
    it('takes the chat prefix and the plain name sent around a chat line for display only', () =>
    {
        expect(isDisplayOnlyNameChange('Staffer', '[<font color="#ff0000">MOD</font>] Staffer')).toBe(true);
        expect(isDisplayOnlyNameChange('Staffer', '[MOD] Staffer')).toBe(true);
        expect(isDisplayOnlyNameChange('Staffer', 'Staffer')).toBe(true);
    });

    it('takes a real rename for one, also when the new name ends with the old one', () =>
    {
        expect(isDisplayOnlyNameChange('Bob', 'Alice')).toBe(false);
        expect(isDisplayOnlyNameChange('Bob', 'BigBob')).toBe(false);
        expect(isDisplayOnlyNameChange('', 'Alice')).toBe(false);
    });
});
