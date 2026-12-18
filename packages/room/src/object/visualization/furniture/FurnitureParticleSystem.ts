import { IAdvancedMap, IGraphicAsset, IParticleSystem, IRoomObjectSprite } from '@octane/api';
import { AdvancedMap, TextureUtils, Vector3d } from '@octane/utils';
import { AlphaFilter, Graphics, Matrix, Point, Sprite, Texture } from 'pixi.js';
import { FurnitureAnimatedVisualization } from './FurnitureAnimatedVisualization';
import { FurnitureParticleSystemEmitter } from './FurnitureParticleSystemEmitter';

export class FurnitureParticleSystem
{
    private _emitters: IAdvancedMap<number, FurnitureParticleSystemEmitter> = new AdvancedMap();
    private _visualization: FurnitureAnimatedVisualization;
    private _size: number = 0;
    private _canvasId: number = -1;
    private _offsetY: number = 0;
    private _currentEmitter: FurnitureParticleSystemEmitter | null = null;
    private _canvasTexture: Texture | null = null;
    private _roomSprite: IRoomObjectSprite | null = null;
    private _hasIgnited: boolean = false;
    private _centerX: number = 0;
    private _centerY: number = 0;
    private _scaleMultiplier: number = 1;
    private _blackOverlay: Graphics | null = null;
    private _blackOverlayAlphaTransform: AlphaFilter = new AlphaFilter();
    private _particleColorTransform: AlphaFilter = new AlphaFilter();
    private _translationMatrix: Matrix = new Matrix();
    private _blend: number = 1;
    private _emptySprite: Sprite | null = null;
    private _particleSprite: Sprite = new Sprite();
    private _isDone: boolean = false;

    constructor(visualization: FurnitureAnimatedVisualization)
    {
        this._visualization = visualization;
        this._blackOverlayAlphaTransform.alpha = 1;
    }

    public dispose(): void
    {
        for(const emitter of this._emitters.getValues()) emitter.dispose();

        this._emitters = new AdvancedMap();
        this._currentEmitter = null;
        this._roomSprite = null;

        if(this._canvasTexture)
        {
            this._canvasTexture.destroy(true);
            this._canvasTexture = null;
        }

        if(this._blackOverlay)
        {
            this._blackOverlay.destroy();
            this._blackOverlay = null;
        }

        if(this._emptySprite)
        {
            this._emptySprite.destroy();
            this._emptySprite = null;
        }

        this._particleSprite.destroy();
        this._blackOverlayAlphaTransform.destroy();
        this._particleColorTransform.destroy();
    }

    public reset(): void
    {
        if(this._currentEmitter) this._currentEmitter.reset();

        this._currentEmitter = null;
        this._hasIgnited = false;
        this._isDone = false;

        this.updateCanvas();
    }

    public setAnimation(id: number): void
    {
        if(this._currentEmitter) this._currentEmitter.reset();

        this._currentEmitter = (this._emitters.getValue(id) ?? null);
        this._hasIgnited = false;
        this._isDone = false;

        this.updateCanvas();
    }

    private updateCanvas(): void
    {
        if(!this._currentEmitter || (this._canvasId === -1)) return;

        this._roomSprite = this._visualization.getSprite(this._canvasId);

        if(this._roomSprite && this._roomSprite.texture)
        {
            if((this._roomSprite.width <= 1) || (this._roomSprite.height <= 1)) return;

            if(this._canvasTexture && ((this._canvasTexture.width !== this._roomSprite.width) || (this._canvasTexture.height !== this._roomSprite.height)))
            {
                this._canvasTexture.destroy(true);
                this._canvasTexture = null;
            }

            this.clearCanvas();

            this._centerX = -(this._roomSprite.offsetX);
            this._centerY = -(this._roomSprite.offsetY);
            this._roomSprite.texture = this._canvasTexture;
        }
    }

    public getLayerYOffset(scale: number, direction: number, layerId: number): number
    {
        if(this._currentEmitter && (this._currentEmitter.roomObjectSpriteId === layerId))
        {
            return this._currentEmitter.y * this._scaleMultiplier;
        }

        return 0;
    }

    public controlsSprite(spriteId: number): boolean
    {
        if(this._currentEmitter) return this._currentEmitter.roomObjectSpriteId === spriteId;

        return false;
    }

    public updateSprites(): void
    {
        if(!this._currentEmitter || !this._roomSprite) return;

        if(this._canvasTexture && (this._roomSprite.texture !== this._canvasTexture))
        {
            this._roomSprite.texture = this._canvasTexture;
        }

        if(this._hasIgnited)
        {
            const emitterSprite = ((this._currentEmitter.roomObjectSpriteId >= 0) ? this._visualization.getSprite(this._currentEmitter.roomObjectSpriteId) : null);

            if(emitterSprite) emitterSprite.visible = false;
        }
    }

    public updateAnimation(): void
    {
        if(!this._currentEmitter || !this._roomSprite || this._isDone) return;

        const projectionScale = 10;

        if(!this._hasIgnited && this._currentEmitter.hasIgnited) this._hasIgnited = true;

        const offsetY = (this._offsetY * this._scaleMultiplier);

        this._currentEmitter.update();

        if(this._hasIgnited)
        {
            const emitterSprite = ((this._currentEmitter.roomObjectSpriteId >= 0) ? this._visualization.getSprite(this._currentEmitter.roomObjectSpriteId) : null);

            if(emitterSprite) emitterSprite.visible = false;

            if(!this._canvasTexture) this.updateCanvas();

            const canvasTexture = this.clearCanvas();

            for(const particle of this._currentEmitter.particles)
            {
                const tx = (this._centerX + ((((particle.x - particle.z) * projectionScale) / 10) * this._scaleMultiplier));
                const ty = ((this._centerY - offsetY) + ((((particle.y + ((particle.x + particle.z) / 2)) * projectionScale) / 10) * this._scaleMultiplier));
                const asset = particle.getAsset();

                this._particleSprite.texture = Texture.EMPTY;
                this._particleSprite.tint = 0xFFFFFF;
                this._particleSprite.width = 1;
                this._particleSprite.height = 1;
                this._particleSprite.x = 0;
                this._particleSprite.y = 0;
                this._particleSprite.filters = [];

                if(asset && asset.texture)
                {
                    this._particleSprite.texture = asset.texture;
                    this._particleSprite.width = asset.texture.width;
                    this._particleSprite.height = asset.texture.height;

                    if(particle.fade && (particle.alphaMultiplier < 1))
                    {
                        this._translationMatrix.identity();
                        this._translationMatrix.translate((tx + asset.offsetX), (ty + asset.offsetY));

                        this._particleColorTransform.alpha = particle.alphaMultiplier;

                        this._particleSprite.filters = [this._particleColorTransform];

                        TextureUtils.writeToTexture(this._particleSprite, canvasTexture, false, this._translationMatrix);
                    }
                    else
                    {
                        const point = new Point((tx + asset.offsetX), (ty + asset.offsetY));

                        this._particleSprite.x = point.x;
                        this._particleSprite.y = point.y;

                        TextureUtils.writeToTexture(this._particleSprite, canvasTexture, false);
                    }
                }
                else
                {
                    this._particleSprite.tint = 0xFFFFFF;
                    this._particleSprite.x = (tx - 1);
                    this._particleSprite.y = (ty - 1);
                    this._particleSprite.width = 2;
                    this._particleSprite.height = 2;

                    TextureUtils.writeToTexture(this._particleSprite, canvasTexture, false);
                }
            }

            if(!this._currentEmitter.particles.length)
            {
                this._isDone = true;

                return;
            }
        }
    }

    public parseData(particleSystem: IParticleSystem): void
    {
        this._size = (particleSystem.size ?? 0);
        this._canvasId = ((particleSystem.canvasId !== undefined) ? particleSystem.canvasId : -1);
        this._offsetY = ((particleSystem.offsetY !== undefined) ? particleSystem.offsetY : 10);
        this._scaleMultiplier = (this._size / 64);
        this._blend = ((particleSystem.blend !== undefined) ? particleSystem.blend : 1);
        this._blend = Math.min(this._blend, 1);

        this._blackOverlayAlphaTransform.alpha = this._blend;

        if(!particleSystem.emitters || !particleSystem.emitters.length) return;

        for(const emitter of particleSystem.emitters)
        {
            const emitterId = emitter.id;
            const simulation = emitter.simulation;

            // An emitter without an id cannot be started, one without a simulation cannot move.
            if((emitterId === undefined) || !simulation) continue;

            const emitterName = emitter.name;
            const emitterSpriteId = emitter.spriteId;

            const particleEmitter = new FurnitureParticleSystemEmitter(emitterName, emitterSpriteId);

            this._emitters.add(emitterId, particleEmitter);

            const burstPulse = ((emitter.burstPulse !== undefined) ? emitter.burstPulse : 1);
            // Missing numbers stay NaN, as they always did (AIR's Number default).
            const maxNumParticles = (emitter.maxNumParticles ?? NaN);
            const particlesPerFrame = (emitter.particlesPerFrame ?? NaN);
            const fuseTime = (emitter.fuseTime ?? NaN);
            const simulationForce = (simulation.force ?? NaN);
            const simulationDirection = (simulation.direction ?? NaN);
            const simulationGravity = (simulation.gravity ?? NaN);
            const simulationAirFriction = (simulation.airFriction ?? NaN);
            const simulationShape = (simulation.shape ?? '');
            const simulationEnergy = (simulation.energy ?? NaN);

            for(const particle of (emitter.particles ?? []))
            {
                const lifeTime = particle.lifeTime;
                const isEmitter = (particle.isEmitter || false);
                const fade = (particle.fade || false);

                const frames: (IGraphicAsset | null)[] = [];
                const assets = this._visualization.asset;

                for(const name of (particle.frames ?? [])) frames.push(assets ? assets.getAsset(name) : null);

                particleEmitter.configureParticle(lifeTime, isEmitter, frames, fade);
            }

            particleEmitter.setup(maxNumParticles, particlesPerFrame, simulationForce, new Vector3d(0, simulationDirection, 0), simulationGravity, simulationAirFriction, simulationShape, simulationEnergy, fuseTime, burstPulse);
        }
    }

    /** Takes over the running burst of the system drawn at the previous zoom; without one it starts on emitter 0. */
    public copyStateFrom(particleSystem: FurnitureParticleSystem | null): void
    {
        const previousEmitter = (particleSystem ? particleSystem._currentEmitter : null);
        let emitterId = 0;

        if(particleSystem && previousEmitter)
        {
            emitterId = (particleSystem._emitters.getKey(particleSystem._emitters.getValues().indexOf(previousEmitter)) ?? 0);
        }

        this.setAnimation(emitterId);

        if(this._currentEmitter && particleSystem && previousEmitter) this._currentEmitter.copyStateFrom(previousEmitter, (particleSystem._size / this._size));

        if(this._canvasTexture)
        {
            this._canvasTexture.destroy(true);
            this._canvasTexture = null;
        }
    }

    private clearCanvas(): Texture | null
    {
        if(!this._emptySprite)
        {
            this._emptySprite = new Sprite(Texture.EMPTY);
            this._emptySprite.alpha = 0;
        }

        if(!this._canvasTexture)
        {
            if(this._roomSprite) this._canvasTexture = TextureUtils.createRenderTexture(this._roomSprite.width, this._roomSprite.height);
        }
        else
        {
            TextureUtils.writeToTexture(this._emptySprite, this._canvasTexture, true);
        }

        return this._canvasTexture;
    }
}
