import { afterEach, describe, expect, it, vi } from 'vitest';
import { GetLiveTickerTime } from './GetTickerTime';

const setHidden = (hidden: boolean) => Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });

describe('GetLiveTickerTime', () =>
{
    afterEach(() =>
    {
        setHidden(false);
        vi.restoreAllMocks();
    });

    it('keeps the frame time while the tab is shown', () =>
    {
        setHidden(false);
        vi.spyOn(performance, 'now').mockReturnValue(90_000);

        expect(GetLiveTickerTime(1_000)).toBe(1_000);
    });

    it('uses the clock while the tab is hidden and no frame is drawn', () =>
    {
        setHidden(true);
        vi.spyOn(performance, 'now').mockReturnValue(90_000);

        expect(GetLiveTickerTime(1_000)).toBe(90_000);
    });

    it('never goes back before the frame time', () =>
    {
        setHidden(true);
        vi.spyOn(performance, 'now').mockReturnValue(500);

        expect(GetLiveTickerTime(1_000)).toBe(1_000);
    });
});
