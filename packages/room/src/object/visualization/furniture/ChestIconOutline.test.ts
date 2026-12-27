import { describe, expect, it } from 'vitest';
import { outlinePixels } from './ChestIconOutline';

const pixel = (image: { data: Uint8ClampedArray; width: number }, x: number, y: number) =>
    Array.from(image.data.slice(((y * image.width) + x) * 4, (((y * image.width) + x) * 4) + 4));

describe('chest icon outline', () =>
{
    it('draws a white pixel beside an edge and a softer one at a corner', () =>
    {
        const outlined = outlinePixels([ 200, 10, 20, 255 ], 1, 1);

        expect([ outlined.width, outlined.height ]).toEqual([ 3, 3 ]);
        expect(pixel(outlined, 1, 1)).toEqual([ 200, 10, 20, 255 ]);
        expect(pixel(outlined, 0, 1)).toEqual([ 255, 255, 255, 255 ]);
        expect(pixel(outlined, 1, 2)).toEqual([ 255, 255, 255, 255 ]);
        expect(pixel(outlined, 0, 0)).toEqual([ 255, 255, 255, 159 ]);
    });

    it('leaves pixels away from the icon clear', () =>
    {
        const outlined = outlinePixels([ 1, 2, 3, 255, 0, 0, 0, 0, 0, 0, 0, 0 ], 3, 1);

        expect(pixel(outlined, 4, 1)).toEqual([ 0, 0, 0, 0 ]);
    });
});
