import { Texture, TextureSource } from 'pixi.js';
import { IAssetData } from './IAssetData';
import { IGraphicAsset } from './IGraphicAsset';
import { IGraphicAssetPalette } from './IGraphicAssetPalette';

export interface IGraphicAssetCollection
{
    dispose(): void;
    addReference(): void;
    removeReference(): void;
    define(data: IAssetData): void;
    getAsset(name: string): IGraphicAsset | null;
    getAssetWithPalette(name: string, paletteName: string): IGraphicAsset | null;
    getTexture(name: string): Texture | null;
    getPaletteNames(): string[];
    getPaletteColors(paletteName: string): number[] | null;
    getPalette(name: string): IGraphicAssetPalette | null;
    addAsset(name: string, texture: Texture, override: boolean, x?: number, y?: number, flipH?: boolean, flipV?: boolean): boolean;
    disposeAsset(name: string): void;
    referenceCount: number;
    name: string;
    textureSource: TextureSource | null;
    data: IAssetData;
}
