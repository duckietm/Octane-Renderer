import { describe, expect, it } from 'vitest';
import { PlaneMask } from './PlaneMask';

describe('PlaneMask', () =>
{
    it('picks the nearest size when a size has more digits than the others', () =>
    {
        const mask = new PlaneMask();

        mask.createMaskVisualization(64);
        mask.createMaskVisualization(128);
        mask.createMaskVisualization(32);

        expect(mask.getVisualizationSize(32)).toBe(32);
        expect(mask.getVisualizationSize(64)).toBe(64);
        expect(mask.getVisualizationSize(120)).toBe(128);

        mask.dispose();
    });
});
