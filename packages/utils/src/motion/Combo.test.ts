import { describe, expect, it } from 'vitest';
import { Combo } from './Combo';
import { Motion } from './Motion';

class Endless extends Motion
{
    public ticks = 0;

    public get complete(): boolean
    {
        return false;
    }

    public tick(time: number): void
    {
        this.ticks++;
    }
}

describe('Combo', () =>
{
    it('ticks while none of its motions has completed', () =>
    {
        const motion = new Endless(document.createElement('div'));
        const combo = new Combo(motion);

        combo.start();

        expect(() => combo.tick(0)).not.toThrow();
        expect(() => combo.tick(16)).not.toThrow();
        expect(motion.ticks).toBe(2);
        expect(combo.complete).toBe(false);
    });

    it('drops a completed motion and keeps ticking the others', () =>
    {
        const done = new Motion(document.createElement('div'));
        const running = new Endless(document.createElement('div'));
        const combo = new Combo(done, running);

        combo.start();
        combo.tick(0);
        combo.tick(16);
        combo.tick(32);

        expect(done.running).toBe(false);
        expect(running.running).toBe(true);
        expect(running.ticks).toBe(3);
        expect(combo.complete).toBe(false);
    });

    it('completes once every motion has completed', () =>
    {
        const combo = new Combo(new Motion(document.createElement('div')), new Motion(document.createElement('div')));

        combo.start();
        combo.tick(0);
        combo.tick(16);

        expect(combo.complete).toBe(true);
    });
});
