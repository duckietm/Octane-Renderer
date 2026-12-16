import { describe, expect, it } from 'vitest';
import { GroupBadgePart } from './GroupBadgePart';

describe('GroupBadgePart codes', () =>
{
    it('pads the written number of an alternate symbol', () =>
    {
        expect(GroupBadgePart.getCode(GroupBadgePart.SYMBOL, 103, 5, 4)).toBe('t03054');
        expect(GroupBadgePart.getCode(GroupBadgePart.SYMBOL, 112, 5, 4)).toBe('t12054');
    });

    it('keeps the codes of bases and plain symbols', () =>
    {
        expect(GroupBadgePart.getCode(GroupBadgePart.BASE, 3, 11, 0)).toBe('b03110');
        expect(GroupBadgePart.getCode(GroupBadgePart.SYMBOL, 42, 5, 4)).toBe('s42054');
    });
});
