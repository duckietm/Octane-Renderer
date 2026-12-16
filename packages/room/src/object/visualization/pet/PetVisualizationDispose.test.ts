import { describe, expect, it, vi } from 'vitest';
import { PetVisualization } from './PetVisualization';

describe('PetVisualization.dispose', () =>
{
    it('disposes every animation state once', () =>
    {
        const posture = { dispose: vi.fn() };
        const gesture = { dispose: vi.fn() };
        const visualization = new PetVisualization();

        (visualization as unknown as { _animationStates: unknown[] })._animationStates = [ posture, gesture ];

        visualization.dispose();

        expect(posture.dispose).toHaveBeenCalledTimes(1);
        expect(gesture.dispose).toHaveBeenCalledTimes(1);
    });
});
