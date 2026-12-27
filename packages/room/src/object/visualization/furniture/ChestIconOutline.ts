import { Texture } from 'pixi.js';

/** How far the outline reaches past the icon, in pixels. */
export const OUTLINE_SIZE: number = 1;

/** The glow's strength, and the weights of its two pixel blur along one axis. */
const GLOW_STRENGTH: number = 10;
const GLOW_WEIGHTS: number[] = [ 0.25, 0.5, 0.25 ];

interface IOutlinedPixels
{
    data: Uint8ClampedArray;
    width: number;
    height: number;
}

/**
 * The icon with the official client's white glow (blur 2, strength 10) around it: a solid pixel beside every edge and a
 * softer one at its corners. The result is one pixel bigger on each side and holds straight (not premultiplied) colours.
 */
export const outlinePixels = (pixels: ArrayLike<number>, width: number, height: number): IOutlinedPixels =>
{
    const outlinedWidth = (width + (OUTLINE_SIZE * 2));
    const outlinedHeight = (height + (OUTLINE_SIZE * 2));
    const data = new Uint8ClampedArray(outlinedWidth * outlinedHeight * 4);

    const alphaAt = (x: number, y: number): number =>
        (((x < 0) || (y < 0) || (x >= width) || (y >= height)) ? 0 : (pixels[(((y * width) + x) * 4) + 3] / 255));

    for(let y = 0; y < outlinedHeight; y++)
    {
        for(let x = 0; x < outlinedWidth; x++)
        {
            const sourceX = (x - OUTLINE_SIZE);
            const sourceY = (y - OUTLINE_SIZE);
            let glow = 0;

            for(let row = -1; row <= 1; row++)
            {
                for(let column = -1; column <= 1; column++)
                {
                    glow += (alphaAt(sourceX + column, sourceY + row) * GLOW_WEIGHTS[row + 1] * GLOW_WEIGHTS[column + 1]);
                }
            }

            glow = Math.min(1, (glow * GLOW_STRENGTH));

            const own = alphaAt(sourceX, sourceY);
            const behind = (glow * (1 - own));
            const alpha = (own + behind);

            if(alpha <= 0) continue;

            const target = (((y * outlinedWidth) + x) * 4);
            const source = (((sourceY * width) + sourceX) * 4);

            for(let channel = 0; channel < 3; channel++)
            {
                const color = ((own > 0) ? pixels[source + channel] : 0);

                data[target + channel] = Math.round(((color * own) + (255 * behind)) / alpha);
            }

            data[target + 3] = Math.round(alpha * 255);
        }
    }

    return { data, width: outlinedWidth, height: outlinedHeight };
};

/** The icon's texture with the outline drawn around it, or null when the picture's pixels cannot be read. */
export const createChestIconTexture = (texture: Texture): Texture | null =>
{
    const resource = texture.source?.resource as CanvasImageSource | undefined;

    if(!resource || (typeof document === 'undefined')) return null;

    const width = Math.max(1, Math.round(texture.frame.width));
    const height = Math.max(1, Math.round(texture.frame.height));
    const canvas = document.createElement('canvas');

    canvas.width = width;
    canvas.height = height;

    const reader = canvas.getContext('2d', { willReadFrequently: true });

    if(!reader) return null;

    let pixels: Uint8ClampedArray;

    try
    {
        reader.drawImage(resource, texture.frame.x, texture.frame.y, width, height, 0, 0, width, height);
        pixels = reader.getImageData(0, 0, width, height).data;
    }
    catch
    {
        return null;
    }

    const outlined = outlinePixels(pixels, width, height);
    const outlinedCanvas = document.createElement('canvas');

    outlinedCanvas.width = outlined.width;
    outlinedCanvas.height = outlined.height;

    const context = outlinedCanvas.getContext('2d');

    if(!context) return null;

    const output = context.createImageData(outlined.width, outlined.height);

    output.data.set(outlined.data);
    context.putImageData(output, 0, 0);

    const result = Texture.from(outlinedCanvas, true);

    result.source.scaleMode = 'nearest';

    return result;
};
