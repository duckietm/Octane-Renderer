import { Texture } from 'pixi.js';

export interface IImageResult
{
    id: number;
    data: Texture | null;
    image: HTMLImageElement | null;
    getImage(): Promise<HTMLImageElement | null>;
    dispose(): void;
}
