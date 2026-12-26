import { describe, expect, it, vi } from 'vitest';
import { SessionDataManager } from './SessionDataManager';

describe('SessionDataManager UI flags', () =>
{
    it('keeps "skip the custom window warnings" in bit 4, beside the other flags', () =>
    {
        const manager = new SessionDataManager();
        const send = vi.spyOn(manager, 'send').mockImplementation(() => undefined);

        manager.setFriendBarState(true);
        manager.setWiredUIWarningIgnored(true);
        manager.setWiredUIWarningIgnored(true);
        expect(manager.uiFlags).toBe(5);

        manager.setWiredUIWarningIgnored(false);
        expect(manager.uiFlags).toBe(1);
        expect(send).toHaveBeenCalledTimes(3);
    });
});

describe('SessionDataManager respect', () =>
{
    it('gives a refused respect back', () =>
    {
        const manager = new SessionDataManager();
        const before = manager.getUserDataSnapshot().respectsLeft;

        manager.refundRespect();

        expect(manager.getUserDataSnapshot().respectsLeft).toBe(before + 1);
    });
});
