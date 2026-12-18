import { IGraphicAssetPalette } from '@octane/api';
import { GetRenderer } from '@octane/utils';
import { Texture } from 'pixi.js';

export class GraphicAssetPalette implements IGraphicAssetPalette
{
    private _palette: [number, number, number][];
    private _primaryColor: number;
    private _secondaryColor: number;

    constructor(palette: [number, number, number][], primaryColor: number, secondaryColor: number)
    {
        this._palette = palette;

        while(this._palette.length < 256) this._palette.push([0, 0, 0]);

        this._primaryColor = primaryColor;
        this._secondaryColor = secondaryColor;
    }

    /** Null when there is nothing to draw with (no renderer yet, no 2D context): the caller keeps the asset unrecoloured. */
    public applyPalette(texture: Texture): Texture | null
    {
        const renderer = GetRenderer();

        if(!renderer) return null;

        const canvas = renderer.texture.generateCanvas(texture);
        const ctx = canvas.getContext('2d');

        if(!ctx) return null;
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        for(let i = 0; i < imageData.data.length; i += 4)
        {
            let paletteColor = this._palette[imageData.data[i + 1]];

            if(paletteColor === undefined) paletteColor = [0, 0, 0];

            imageData.data[i] = paletteColor[0];
            imageData.data[i + 1] = paletteColor[1];
            imageData.data[i + 2] = paletteColor[2];
        }

        ctx.putImageData(imageData, 0, 0);

        const newTexture = Texture.from(canvas, true);

        newTexture.source.hitMap = imageData.data;

        return newTexture;
    }

    public get primaryColor(): number
    {
        return this._primaryColor;
    }

    public get secondaryColor(): number
    {
        return this._secondaryColor;
    }
}
