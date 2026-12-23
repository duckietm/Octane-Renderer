import { IRoomCanvasObjectLight } from '@octane/api';
import { Container, Point, Sprite, Texture, TextureSource, WebGLRenderer } from 'pixi.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ExtendedSprite, getObjectLightStrength, RoomObjectLightDisplay, RoomSpriteCanvas } from '@octane/room';

const { rendererState } = vi.hoisted(() =>
{
    const rendererState: { value: object | null } = { value: null };

    return { rendererState };
});

vi.mock('@octane/utils', async importOriginal => ({
    ...(await importOriginal<object>()),
    GetRenderer: () => rendererState.value
}));

const TARGET = 7;
const NEAR = 8;
const ROOM = 1;

interface Outline
{
    blendMode: string;
    alpha: number;
    x: number;
}

const createCanvas = () =>
{
    const outlines: Outline[][] = [];

    rendererState.value = Object.assign(Object.create(WebGLRenderer.prototype) as object, {
        render: ({ container }: { container: Container }) =>
        {
            const layer = container.children[0];

            outlines.push(layer.children.filter(child => child.visible).map(child => ({ blendMode: child.blendMode, alpha: child.alpha, x: child.x })));
        }
    });

    const master = new Container();
    const display = master.addChild(new Container());
    const texture = new Texture({ source: new TextureSource({ width: 20, height: 20 }) });
    const add = (instanceId: number, x: number) =>
    {
        const sprite = new ExtendedSprite({ texture });

        sprite.label = instanceId.toString();
        sprite.x = x;
        display.addChild(sprite);

        return sprite;
    };

    add(ROOM, 0);
    add(TARGET, 0);
    add(NEAR, 10);
    add(9, 300);

    const visualization = { sprites: [ { visible: true, texture, blendMode: 'normal', planeDrawData: null } ] };
    const objects = new Map<number, object>();

    for(const [ id, x ] of [ [ ROOM, 0 ], [ TARGET, 0 ], [ NEAR, 50 ], [ 9, 300 ] ]) objects.set(id, { visualization, getLocation: () => ({ x, y: 0, z: 0 }) });

    const canvas = Object.create(RoomSpriteCanvas.prototype);

    Object.assign(canvas, {
        _master: master,
        _display: display,
        _width: 400,
        _height: 200,
        _scale: 1,
        _isFlipped: false,
        _screenOffsetX: 0,
        _screenOffsetY: 0,
        _activeSpriteCount: 4,
        _objectLight: null,
        _objectLightDisplay: null,
        _objectLightStrengths: new Map(),
        _geometry: { getScreenPoint: ({ x, y }: { x: number; y: number }) => new Point(x, y) },
        _container: { getRoomObject: (id: number) => objects.get(id) ?? null }
    });

    return { canvas, master, objects, outlines, visualization };
};

const light = (overrides: Partial<IRoomCanvasObjectLight> = {}): IRoomCanvasObjectLight => ({
    opacity: 0.8,
    radius: 100,
    innerRatio: 0,
    allObjects: false,
    targetInstanceId: TARGET,
    unlitInstanceIds: new Set([ ROOM ]),
    ...overrides
});

const lightDisplayOf = (master: Container): RoomObjectLightDisplay =>
{
    const found = master.children.find(child => child instanceof RoomObjectLightDisplay);

    if(!found) throw new Error('no object light');

    return found;
};

describe('RoomSpriteCanvas object light', () =>
{
    beforeEach(() =>
    {
        rendererState.value = null;
    });

    it('fades with the distance on the ground, which is half as high as wide', () =>
    {
        expect(getObjectLightStrength(0, 0, 100, 0.25)).toBe(1);
        expect(getObjectLightStrength(25, 0, 100, 0.25)).toBe(1);
        expect(getObjectLightStrength(50, 0, 100, 0)).toBeCloseTo(0.5);
        expect(getObjectLightStrength(0, 25, 100, 0)).toBeCloseTo(0.5);
        expect(getObjectLightStrength(101, 0, 100, 0)).toBe(0);
        expect(getObjectLightStrength(0, 0, 0, 0)).toBe(0);
    });

    it('lights the target alone and cuts out what stands in front of it', () =>
    {
        const { canvas, outlines } = createCanvas();

        canvas.setObjectLight(light());
        canvas.updateObjectLight();

        expect(outlines).toEqual([ [ { blendMode: 'normal', alpha: 1, x: 0 }, { blendMode: 'erase', alpha: 1, x: 10 } ] ]);
    });

    it('lights every object by its distance, but never the room itself', () =>
    {
        const { canvas, outlines } = createCanvas();

        canvas.setObjectLight(light({ allObjects: true }));
        canvas.updateObjectLight();

        expect(outlines).toEqual([ [
            { blendMode: 'normal', alpha: 1, x: 0 },
            { blendMode: 'erase', alpha: 1, x: 10 },
            { blendMode: 'normal', alpha: 0.5, x: 10 }
        ] ]);
    });

    it('says so only once it is on the screen, and redraws the outlines once per picture', () =>
    {
        const { canvas, master, outlines } = createCanvas();

        expect(canvas.setObjectLight(light())).toBe(false);

        canvas.updateObjectLight();
        canvas.updateObjectLight();

        expect(outlines).toHaveLength(1);

        lightDisplayOf(master).onRender?.(rendererState.value as never);
        canvas.updateObjectLight();

        expect(canvas.setObjectLight(light())).toBe(true);
        expect(outlines).toHaveLength(2);
    });

    it('draws nothing for an object without a picture, without WebGL, and after it ends', () =>
    {
        const { canvas, master, visualization } = createCanvas();

        visualization.sprites[0].visible = false;
        canvas.setObjectLight(light());
        canvas.updateObjectLight();

        expect(() => lightDisplayOf(master)).toThrow();

        visualization.sprites[0].visible = true;
        canvas.setObjectLight(light());
        canvas.updateObjectLight();

        const lightDisplay = lightDisplayOf(master);

        expect(lightDisplay.visible).toBe(true);
        expect(canvas.setObjectLight(null)).toBe(false);
        expect(lightDisplay.visible).toBe(false);
        expect(lightDisplay.shader?.resources.uObjects).toBe(Texture.EMPTY.source);

        rendererState.value = {};

        expect(canvas.setObjectLight(light())).toBe(false);
        expect(lightDisplay.visible).toBe(false);
    });

    it('keeps the whole room dark when the target leaves', () =>
    {
        const { canvas, master, objects, outlines } = createCanvas();

        canvas.setObjectLight(light());
        objects.delete(TARGET);
        canvas.updateObjectLight();

        expect(outlines).toEqual([ [] ]);
        expect(lightDisplayOf(master).visible).toBe(true);
    });

    it('lets go of everything when it is destroyed', () =>
    {
        const { canvas, master } = createCanvas();

        canvas.setObjectLight(light());
        canvas.updateObjectLight();

        const lightDisplay = lightDisplayOf(master);
        const sprites = (lightDisplay as unknown as { _outlineSprites: Sprite[] })._outlineSprites.slice();

        lightDisplay.destroy();

        expect(lightDisplay.destroyed).toBe(true);
        expect(sprites.every(sprite => sprite.destroyed)).toBe(true);
        expect(master.children).toHaveLength(1);
    });
});
