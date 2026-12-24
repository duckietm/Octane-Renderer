import { Container, GlProgram, Mesh, MeshGeometry, Renderer, RenderTexture, Shader, Sprite, Texture, UniformGroup } from 'pixi.js';
import { ExtendedSprite } from './ExtendedSprite';

const VERTEX = `#version 300 es
in vec2 aPosition;
in vec2 aUV;

out vec2 vPosition;
out vec2 vUV;

uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;

void main(void)
{
    gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0);

    vPosition = aPosition;
    vUV = aUV;
}`;

const FRAGMENT = `#version 300 es
in vec2 vPosition;
in vec2 vUV;

out vec4 finalColor;

uniform sampler2D uObjects;
uniform vec4 uLight;
uniform vec2 uStrength;

void main(void)
{
    float ground = 0.0;

    if(uLight.z > 0.0)
    {
        float distance = length((vPosition - uLight.xy) / uLight.zw);

        ground = 1.0 - clamp((distance - uStrength.y) / max(1.0 - uStrength.y, 0.001), 0.0, 1.0);
    }

    finalColor = vec4(0.0, 0.0, 0.0, uStrength.x * (1.0 - max(ground, texture(uObjects, vUV).a)));
}`;

let glProgram: GlProgram | null = null;

const getGlProgram = (): GlProgram =>
{
    if(!glProgram) glProgram = GlProgram.from({ vertex: VERTEX, fragment: FRAGMENT, name: 'room-object-light', preferredFragmentPrecision: 'highp' });

    return glProgram;
};

/** Half the light's width is its height: the ground is seen from the side. */
const GROUND_RATIO = 0.5;

/** How brightly the light shines (0 to 1) on something `x`, `y` pixels from its middle. */
export const getObjectLightStrength = (x: number, y: number, radius: number, innerRatio: number): number =>
{
    if(radius <= 0) return 0;

    const distance = Math.hypot((x / radius), (y / (radius * GROUND_RATIO)));

    return (1 - Math.min(1, Math.max(0, ((distance - innerRatio) / Math.max((1 - innerRatio), 0.001)))));
};

interface Box
{
    left: number;
    top: number;
    right: number;
    bottom: number;
}

/** The sprite's rectangle in display coordinates; a flipped sprite grows to the left or up. */
const boxOf = (sprite: ExtendedSprite, texture: Texture): Box =>
{
    const width = (texture.width * sprite.scale.x);
    const height = (texture.height * sprite.scale.y);

    return {
        left: Math.min(sprite.x, (sprite.x + width)),
        top: Math.min(sprite.y, (sprite.y + height)),
        right: Math.max(sprite.x, (sprite.x + width)),
        bottom: Math.max(sprite.y, (sprite.y + height))
    };
};

/**
 * The darkness over a room canvas that leaves lit objects bright along their own outlines. The outlines are drawn each
 * frame into the alpha of one screen-sized texture: a lit sprite adds itself, a sprite in front of it cuts itself out.
 * Only those sprites are drawn, so an ordinary light costs a handful of quads and one quad over the room.
 */
export class RoomObjectLightDisplay extends Mesh<MeshGeometry, Shader>
{
    private _uniforms: UniformGroup;
    private _objects: RenderTexture | null = null;
    private _scene: Container = new Container();
    private _outlines: Container = new Container();
    private _outlineSprites: Sprite[] = [];
    private _outlineCount: number = 0;
    private _boxWidth: number = -1;
    private _boxHeight: number = -1;
    private _drawn: boolean = false;
    private _outlinesOld: boolean = true;

    constructor()
    {
        const uniforms = new UniformGroup({
            uLight: { value: new Float32Array(4), type: 'vec4<f32>' },
            uStrength: { value: new Float32Array(2), type: 'vec2<f32>' }
        });

        super({
            geometry: new MeshGeometry({
                positions: new Float32Array(8),
                uvs: new Float32Array([ 0, 0, 1, 0, 1, 1, 0, 1 ]),
                indices: new Uint32Array([ 0, 1, 2, 0, 2, 3 ])
            }),
            shader: new Shader({ glProgram: getGlProgram(), resources: { lightUniforms: uniforms, uObjects: Texture.EMPTY.source } })
        });

        this._uniforms = uniforms;
        this._scene.addChild(this._outlines);
        this.eventMode = 'none';
        this.visible = false;

        this.onRender = () =>
        {
            this._drawn = true;
            this._outlinesOld = true;
        };
    }

    /** The darkness has been on the screen since it was last switched on. */
    public get drawn(): boolean
    {
        return (this.visible && this._drawn);
    }

    public hide(): void
    {
        if(!this.visible) return;

        this.visible = false;
        this._drawn = false;
        this._outlinesOld = true;
        this._outlineCount = 0;
        this.releaseUnused();
        this.releaseObjects();
    }

    /** The light of this frame; `centre` null leaves the whole room dark. */
    public setLight(width: number, height: number, centre: { x: number; y: number } | null, radius: number, innerRatio: number, opacity: number): void
    {
        if((width !== this._boxWidth) || (height !== this._boxHeight))
        {
            this._boxWidth = width;
            this._boxHeight = height;
            this.geometry.positions = new Float32Array([ 0, 0, width, 0, width, height, 0, height ]);
        }

        const light = this._uniforms.uniforms.uLight as Float32Array;
        const strength = this._uniforms.uniforms.uStrength as Float32Array;

        light[0] = (centre ? centre.x : 0);
        light[1] = (centre ? centre.y : 0);
        light[2] = (centre ? radius : 0);
        light[3] = (centre ? (radius * GROUND_RATIO) : 0);
        strength[0] = opacity;
        strength[1] = innerRatio;

        this._uniforms.update();
        this.visible = true;
    }

    /**
     * Draws the outlines of the lit sprites among the first `count` children of `display`, which are in drawing order.
     * `strengthOf` says how brightly the object of a sprite's label is lit.
     */
    public drawObjects(renderer: Renderer, display: Container, count: number, strengthOf: (label: string) => number): void
    {
        if(!this.visible || !this._outlinesOld) return;

        this._outlinesOld = false;
        this._outlineCount = 0;

        this.collect(display, count, strengthOf);
        this.releaseUnused();

        const objects = this.fitObjects();

        this._outlines.position.copyFrom(display.position);
        this._outlines.scale.copyFrom(display.scale);

        renderer.render({ container: this._scene, target: objects, clear: true, clearColor: [ 0, 0, 0, 0 ] });
    }

    private collect(display: Container, count: number, strengthOf: (label: string) => number): void
    {
        let lit: Box | null = null;

        for(let index = 0; index < count; index++)
        {
            const sprite = display.children[index] as ExtendedSprite;

            if(!sprite || sprite.planeDrawData || (sprite.blendMode === 'add') || (sprite.blendMode === 'screen')) continue;

            const texture = sprite.sourceTexture;

            if((texture === Texture.EMPTY) || texture.destroyed || !texture.source) continue;

            const strength = strengthOf(sprite.label);

            if(strength <= 0)
            {
                if(!lit) continue;

                const box = boxOf(sprite, texture);

                if((box.left < lit.right) && (box.right > lit.left) && (box.top < lit.bottom) && (box.bottom > lit.top)) this.addOutline(sprite, texture, 'erase', sprite.alpha);

                continue;
            }

            const box = boxOf(sprite, texture);

            lit = !lit ? box : {
                left: Math.min(lit.left, box.left),
                top: Math.min(lit.top, box.top),
                right: Math.max(lit.right, box.right),
                bottom: Math.max(lit.bottom, box.bottom)
            };

            if(strength < 1) this.addOutline(sprite, texture, 'erase', sprite.alpha);

            this.addOutline(sprite, texture, 'normal', (sprite.alpha * strength));
        }
    }

    private addOutline(source: ExtendedSprite, texture: Texture, blendMode: 'erase' | 'normal', alpha: number): void
    {
        let sprite = this._outlineSprites[this._outlineCount] ?? null;

        if(!sprite)
        {
            sprite = new Sprite();

            this._outlineSprites.push(sprite);
            this._outlines.addChild(sprite);
        }

        this._outlineCount++;

        if(sprite.texture !== texture) sprite.texture = texture;
        if(sprite.blendMode !== blendMode) sprite.blendMode = blendMode;

        sprite.alpha = alpha;
        sprite.position.set(source.x, source.y);
        sprite.scale.set(source.scale.x, source.scale.y);
        sprite.visible = true;
    }

    private releaseUnused(): void
    {
        for(let index = this._outlineCount; index < this._outlineSprites.length; index++)
        {
            const sprite = this._outlineSprites[index];

            if(!sprite.visible) continue;

            sprite.visible = false;
            sprite.texture = Texture.EMPTY;
        }
    }

    private fitObjects(): RenderTexture
    {
        if(this._objects && (this._objects.width === this._boxWidth) && (this._objects.height === this._boxHeight)) return this._objects;

        this.releaseObjects();

        const objects = RenderTexture.create({ width: this._boxWidth, height: this._boxHeight, resolution: 1, scaleMode: 'nearest' });

        this._objects = objects;

        if(this.shader) this.shader.resources.uObjects = objects.source;

        return objects;
    }

    private releaseObjects(): void
    {
        if(!this._objects) return;

        if(this.shader) this.shader.resources.uObjects = Texture.EMPTY.source;

        this._objects.destroy(true);

        this._objects = null;
    }

    public override destroy(): void
    {
        this.hide();
        this.releaseObjects();

        const geometry = this.geometry;
        const shader = this.shader;

        super.destroy();

        geometry?.destroy();
        shader?.destroy();
        this._scene.destroy({ children: true });
        this._outlineSprites = [];
    }
}
