import { describe, expect, it } from 'vitest';
import { AvatarTurnTracker } from './AvatarTurnTracker';

describe('AvatarTurnTracker', () =>
{
    it('ignores the jitter of a press', () =>
    {
        const tracker = new AvatarTurnTracker(100, 100, 0, 90, 90);

        expect(tracker.move(102, 101, 1000)).toBe(-1);
        expect(tracker.cancelled).toBe(false);
    });

    it('leaves a quick drag to the room', () =>
    {
        const tracker = new AvatarTurnTracker(100, 100, 0, 90, 90);

        expect(tracker.move(120, 100, 100)).toBe(-1);
        expect(tracker.cancelled).toBe(true);
        expect(tracker.move(400, 100, 1000)).toBe(-1);
    });

    it('turns an eighth for every 50 px, clockwise to the right', () =>
    {
        const tracker = new AvatarTurnTracker(100, 100, 0, 90, 90);

        expect(tracker.move(105, 100, 300)).toBe(2);
        expect(tracker.move(155, 100, 350)).toBe(3);
        expect(tracker.move(205, 100, 400)).toBe(4);
        expect(tracker.move(55, 100, 450)).toBe(1);
        expect(tracker.move(-295, 100, 500)).toBe(2);
        expect(tracker.direction).toBe(2);
    });

    it('names the tile next to the avatar in each direction', () =>
    {
        expect(AvatarTurnTracker.tileTowards(5, 5, 0)).toEqual({ x: 5, y: 4 });
        expect(AvatarTurnTracker.tileTowards(5, 5, 2)).toEqual({ x: 6, y: 5 });
        expect(AvatarTurnTracker.tileTowards(5, 5, 3)).toEqual({ x: 6, y: 6 });
        expect(AvatarTurnTracker.tileTowards(5, 5, 4)).toEqual({ x: 5, y: 6 });
        expect(AvatarTurnTracker.tileTowards(5, 5, 7)).toEqual({ x: 4, y: 4 });
    });
});
