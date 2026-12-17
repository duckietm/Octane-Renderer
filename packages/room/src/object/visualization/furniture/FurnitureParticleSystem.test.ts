import { describe, expect, it } from 'vitest';
import { FurnitureAnimatedVisualization } from './FurnitureAnimatedVisualization';
import { FurnitureParticleSystem } from './FurnitureParticleSystem';

const createSystem = (size: number): FurnitureParticleSystem =>
{
    const system = new FurnitureParticleSystem(new FurnitureAnimatedVisualization());

    system.parseData({
        size,
        emitters: [ {
            id: 0,
            spriteId: 3,
            maxNumParticles: 10,
            particlesPerFrame: 2,
            fuseTime: 5,
            simulation: { force: 1, direction: 1, gravity: 1, airFriction: 0.1, shape: 'sphere', energy: 1 },
            particles: [ { lifeTime: 10, frames: [] } ]
        } ]
    });

    return system;
};

describe('FurnitureParticleSystem', () =>
{
    // The fireworks visualization hands over the system of the previous zoom, which is null when the furni has no
    // system for the zoom it was first drawn at: that took the room visualization down with a TypeError.
    it('starts its first emitter when there is no previous system to take over', () =>
    {
        const system = createSystem(64);

        expect(() => system.copyStateFrom(null)).not.toThrow();
        expect(system.controlsSprite(3)).toBe(true);
    });

    it('takes over the running emitter of the previous system', () =>
    {
        const previous = createSystem(32);
        const system = createSystem(64);

        previous.setAnimation(0);
        system.copyStateFrom(previous);

        expect(system.controlsSprite(3)).toBe(true);
    });
});
