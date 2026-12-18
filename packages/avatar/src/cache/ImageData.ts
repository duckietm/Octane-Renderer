import { Container, Point, Rectangle, Texture } from 'pixi.js';

export class ImageData
{
    private _texture: Texture | null;
    private _container: Container | null;
    private _rect: Rectangle;
    private _regPoint: Point;
    private _flipH: boolean;
    private _colorTransform: number | null;

    constructor(texture: Texture | null, rectangle: Rectangle, regPoint: Point, flipH: boolean, color: number | null, container: Container | null = null)
    {
        this._texture = texture;
        this._container = container;
        this._rect = rectangle;
        this._regPoint = regPoint;
        this._flipH = flipH;
        this._colorTransform = color;

        if(flipH) this._regPoint.x = (-(this._regPoint.x) + rectangle.width);
    }

    public dispose(): void
    {
        if(this._container)
        {
            this._container.destroy({ children: true });
            this._container = null;
        }

        this._texture = null;
        this._colorTransform = null;
    }

    public get texture(): Texture | null
    {
        return this._texture;
    }

    public get container(): Container | null
    {
        return this._container;
    }

    public get rect(): Rectangle
    {
        return this._rect;
    }

    public get regPoint(): Point
    {
        return this._regPoint;
    }

    public get flipH(): boolean
    {
        return this._flipH;
    }

    public get colorTransform(): number | null
    {
        return this._colorTransform;
    }

    public get offsetRect(): Rectangle
    {
        return new Rectangle(-(this._regPoint.x), -(this._regPoint.y), this._rect.width, this._rect.height);
    }
}
