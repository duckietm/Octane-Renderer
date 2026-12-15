import { CanvasSource } from 'pixi.js';
import { describe, expect, it, vi } from 'vitest';
import { BadgeImageManager } from './BadgeImageManager';

// A group badge drawn again (new part tables) got a new texture: every furni collection kept the old one, which
// showed the old image and was never freed. It is now drawn into the texture it already has.
const redraw = (previous: unknown, canvas: unknown) => (BadgeImageManager as unknown as { redrawCanvasTexture: (p: unknown, c: unknown) => unknown }).redrawCanvasTexture(previous, canvas);

const canvasTexture = (width = 39, height = 39) =>
{
    const context = { clearRect: vi.fn(), drawImage: vi.fn() };
    const source = Object.create(CanvasSource.prototype) as CanvasSource;

    Object.assign(source, { resource: { width, height, getContext: () => context }, update: vi.fn() });

    return { texture: { destroyed: false, source }, context, source };
};

describe('BadgeImageManager group badge redraw', () =>
{
    it('copies the new drawing into the texture the badge already has', () =>
    {
        const { texture, context, source } = canvasTexture();
        const canvas = { width: 39, height: 39 };

        expect(redraw(texture, canvas)).toBe(texture);
        expect(context.clearRect).toHaveBeenCalledWith(0, 0, 39, 39);
        expect(context.drawImage).toHaveBeenCalledWith(canvas, 0, 0);
        expect(source.update).toHaveBeenCalled();
    });

    it('makes a new texture when there is none, it was destroyed or the size differs', () =>
    {
        const canvas = { width: 39, height: 39 };

        expect(redraw(null, canvas)).toBeNull();
        expect(redraw({ ...canvasTexture().texture, destroyed: true }, canvas)).toBeNull();
        expect(redraw(canvasTexture(20, 20).texture, canvas)).toBeNull();
        expect(redraw({ destroyed: false, source: {} }, canvas)).toBeNull();
    });
});
