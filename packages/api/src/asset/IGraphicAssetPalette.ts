import { Texture } from 'pixi.js';

export interface IGraphicAssetPalette
{
    applyPalette(texture: Texture): Texture | null;
    primaryColor: number;
    secondaryColor: number;
}
