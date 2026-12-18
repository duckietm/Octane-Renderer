import { IGraphicAsset, IVector3D } from '@octane/api';
import { Vector3d } from '@octane/utils';

export class FurnitureParticleSystemParticle
{
    private _x: number = 0;
    private _y: number = 0;
    private _z: number = 0;
    private _lastX: number = 0;
    private _lastY: number = 0;
    private _lastZ: number = 0;
    private _hasMoved: boolean = false;
    private _particleDirection: IVector3D | null = null;
    private _age: number = 0;
    private _lifeTime: number = 0;
    private _isEmitter: boolean = false;
    private _fade: boolean = false;
    private _fadeTime: number = 0;
    private _alphaMultiplier: number = 1;
    private _frames: (IGraphicAsset | null)[] | null = null;

    public init(x: number, y: number, z: number, direction: IVector3D, energy: number, timeStep: number, lifeTime: number, isEmitter: boolean = false, frames: (IGraphicAsset | null)[] | null = null, fade: boolean = false): void
    {
        const particleDirection = new Vector3d(direction.x, direction.y, direction.z);

        particleDirection.multiply(energy);

        this._x = x;
        this._y = y;
        this._z = z;
        this._particleDirection = particleDirection;

        this._lastX = (this._x - (particleDirection.x * timeStep));
        this._lastY = (this._y - (particleDirection.y * timeStep));
        this._lastZ = (this._z - (particleDirection.z * timeStep));
        this._age = 0;
        this._hasMoved = false;
        this._lifeTime = lifeTime;
        this._isEmitter = isEmitter;
        this._frames = frames;
        this._fade = fade;
        this._alphaMultiplier = 1;
        this._fadeTime = (0.5 + (Math.random() * 0.5));
    }

    public dispose(): void
    {
        this._particleDirection = null;
    }

    public update(): void
    {
        this._age++;

        if(this._age === this._lifeTime) this.ignite();

        if(this._fade)
        {
            if((this._age / this._lifeTime) > this._fadeTime)
            {
                this._alphaMultiplier = ((this._lifeTime - this._age) / (this._lifeTime * (1 - this._fadeTime)));
            }
        }
    }

    public getAsset(): IGraphicAsset | null
    {
        if(((this._frames) && (this._frames.length > 0)))
        {
            return (this._frames[(this._age % this._frames.length)] ?? null);
        }
        return null;
    }

    protected ignite(): void
    {
    }

    public get fade(): boolean
    {
        return this._fade;
    }

    public get alphaMultiplier(): number
    {
        return this._alphaMultiplier;
    }

    public get direction(): IVector3D | null
    {
        return this._particleDirection;
    }

    public get age(): number
    {
        return this._age;
    }

    public get isEmitter(): boolean
    {
        return this._isEmitter;
    }

    public get isAlive(): boolean
    {
        return this._age <= this._lifeTime;
    }

    public get x(): number
    {
        return this._x;
    }

    public set x(x: number)
    {
        this._x = x;
    }

    public get y(): number
    {
        return this._y;
    }

    public set y(y: number)
    {
        this._y = y;
    }

    public get z(): number
    {
        return this._z;
    }

    public set z(z: number)
    {
        this._z = z;
    }

    public get lastX(): number
    {
        return this._lastX;
    }

    public set lastX(y: number)
    {
        this._hasMoved = true;
        this._lastX = y;
    }

    public get lastY(): number
    {
        return this._lastY;
    }

    public set lastY(y: number)
    {
        this._hasMoved = true;
        this._lastY = y;
    }

    public get lastZ(): number
    {
        return this._lastZ;
    }

    public set lastZ(z: number)
    {
        this._hasMoved = true;
        this._lastZ = z;
    }

    public get hasMoved(): boolean
    {
        return this._hasMoved;
    }

    public toString(): string
    {
        return [this._x, this._y, this._z].toString();
    }

    public copy(particle: FurnitureParticleSystemParticle, scale: number): void
    {
        this._x = (particle._x * scale);
        this._y = (particle._y * scale);
        this._z = (particle._z * scale);
        this._lastX = (particle._lastX * scale);
        this._lastY = (particle._lastY * scale);
        this._lastZ = (particle._lastZ * scale);
        this._hasMoved = particle.hasMoved;
        this._particleDirection = particle._particleDirection;
        this._age = particle._age;
        this._lifeTime = particle._lifeTime;
        this._isEmitter = particle._isEmitter;
        this._fade = particle._fade;
        this._fadeTime = particle._fadeTime;
        this._alphaMultiplier = particle._alphaMultiplier;
    }
}
