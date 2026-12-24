import { Container, PointData, Texture } from 'pixi.js';
import { IRoomGeometry } from '../IRoomGeometry';
import { IRoomObject } from '../object';
import { RoomObjectSpriteData } from '../RoomObjectSpriteData';
import { ISortableSprite } from '../object';
import { IRoomCanvasMouseListener } from './IRoomCanvasMouseListener';
import { IRoomCanvasObjectLight } from './IRoomObjectLight';

export interface IRoomRenderingCanvas
{
    dispose(): void;
    initialize(width: number, height: number): void;
    setMask(flag: boolean): void;
    /**
     * The colour every sprite of the canvas is multiplied by, except the furniture lights (sprites drawn with the
     * `add` or `screen` blend): a room dimmer that keeps the lights unchanged. White is none.
     */
    setSpriteColor(color: number): void;
    readonly spriteColor: number;
    /** Darkens the canvas round an object that is lit itself; null ends it. True once that is what the canvas shows. */
    setObjectLight(light: IRoomCanvasObjectLight | null): boolean;
    // `point` is the screen position that must stay under the cursor across the
    // transform change; `offsetPoint` is where it should land (defaults to `point`).
    setScale(scale: number, point?: PointData | null, offsetPoint?: PointData | null, isFlipForced?: boolean): void;
    setFlip(flag: boolean, point?: PointData | null, offsetPoint?: PointData | null): void;
    render(time: number, update?: boolean): void;
    update(): void;
    setMouseListener(listener: IRoomCanvasMouseListener): void;
    skipSpriteVisibilityChecking(): void;
    resumeSpriteVisibilityChecking(): void;
    getPlaneSortableSprites(): ISortableSprite[];
    handleMouseEvent(x: number, y: number, type: string, altKey: boolean, ctrlKey: boolean, shiftKey: boolean, buttonDown: boolean): boolean;
    /** Every room object with a sprite under the point (screen pixels, as handleMouseEvent), front-most first. */
    getRoomObjectsAt(x: number, y: number): IRoomObject[];
    getSortableSpriteList(): RoomObjectSpriteData[];
    getDisplayAsTexture(): Texture | null;
    moveLeft(): void;
    moveRight(): void;
    moveUp(): void;
    moveDown(): void;
    id: number;
    geometry: IRoomGeometry;
    master: Container;
    display: Container;
    screenOffsetX: number;
    screenOffsetY: number;
    scale: number;
    isFlipped: boolean;
    width: number;
    height: number;
    canvasUpdated: boolean;
}
