import { Container, Texture } from 'pixi.js';
import { IGraphicAsset } from '../../asset/IGraphicAsset';
import { RoomObjectSpriteData } from '../../room/RoomObjectSpriteData';
import { IActiveActionData } from './actions';
import { IAvatarFigureContainer } from './IAvatarFigureContainer';
import { IAnimationLayerData, ISpriteDataContainer } from './animation';
import { IPartColor } from './structure';

export interface IAvatarImage
{
    dispose(): void;
    /** Frees cached actions the avatar hasn't used for a while; they are rebuilt when needed. */
    disposeInactiveActions(): void;
    setDirection(setType: string, direction: number): void;
    setDirectionAngle(setType: string, angle: number): void;
    updateAnimationByFrames(frameCount?: number): void;
    getScale(): string;
    /** An avatar or effect asset by name, following the avatar's asset aliases. */
    getAsset(name: string): IGraphicAsset | null;
    getSprites(): ISpriteDataContainer[];
    getLayerData(sprite: ISpriteDataContainer): IAnimationLayerData | null;
    /**
     * deferred: the caller shows the texture in the room this frame, so it may be an atlas cell whose
     * pixels are only drawn when the room engine flushes the atlas, just before the stage renders.
     */
    processAsTexture(setType: string, hightlight: boolean, deferred?: boolean): Texture | null;
    /** Gives the atlas cells of kept frames back; the image draws again when it is shown later. */
    releaseCachedFrames?(): void;
    /** Grows each time processAsTexture may have drawn a new frame; the same value means the same picture. */
    readonly textureRevision?: number;
    processAsImageUrl(setType: string): string | null;
    processAsCroppedImageUrl(setType: string, trimTransparentPixels?: boolean): string | null;
    processAsContainer(setType: string): Container | null;
    getDirection(): number;
    getDirectionOffset(): number;
    /** Null once disposed. */
    getFigure(): IAvatarFigureContainer | null;
    getPartColor(partType: string): IPartColor | null;
    getMainAction(): IActiveActionData | null;
    getEffectId(): number;
    isAnimating(): boolean;
    getCanvasOffsets(): number[];
    initActionAppends(): void;
    endActionAppends(): void;
    appendAction(action: string, ..._args: any[]): boolean;
    isPlaceholder(): boolean;
    animationHasResetOnToggle: boolean;
    resetAnimationFrameCounter(): void;
    /** The full figure as camera scene sprites, one per drawn part (AIR AvatarImage.getServerRenderData). */
    getServerRenderData(): RoomObjectSpriteData[];
}
