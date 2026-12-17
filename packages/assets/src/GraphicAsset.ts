import { IGraphicAsset } from '@octane/api';
import { Rectangle, Texture } from 'pixi.js';

export class GraphicAsset implements IGraphicAsset
{
    private static GRAPHIC_POOL: GraphicAsset[] = [];
    private static MAX_POOL_SIZE: number = 2000;

    private _name: string = '';
    private _source: string | null = null;
    private _texture: Texture | null = null;
    private _usesPalette: boolean = false;
    private _x: number = 0;
    private _y: number = 0;
    private _width: number = 0;
    private _height: number = 0;
    private _flipH: boolean = false;
    private _flipV: boolean = false;
    private _rectangle: Rectangle | null = null;
    private _initialized: boolean = false;

    public static createAsset(name: string, source: string | null, texture: Texture | null, x: number, y: number, flipH: boolean = false, flipV: boolean = false, usesPalette: boolean = false): GraphicAsset
    {
        const graphicAsset = (GraphicAsset.GRAPHIC_POOL.pop() ?? new GraphicAsset());

        graphicAsset._name = name;
        graphicAsset._source = source || null;
        // A pooled asset given no texture is never measured again: it used to report the size of the asset it was before.
        graphicAsset._width = 0;
        graphicAsset._height = 0;

        if(texture)
        {
            graphicAsset._texture = texture;
            graphicAsset._initialized = false;
        }
        else
        {
            graphicAsset._texture = null;
            graphicAsset._initialized = true;
        }

        graphicAsset._usesPalette = usesPalette;
        graphicAsset._x = x;
        graphicAsset._y = y;
        graphicAsset._flipH = flipH;
        graphicAsset._flipV = flipV;
        graphicAsset._rectangle = null;

        return graphicAsset;
    }

    public recycle(): void
    {
        this._texture = null;

        if(GraphicAsset.GRAPHIC_POOL.length < GraphicAsset.MAX_POOL_SIZE) GraphicAsset.GRAPHIC_POOL.push(this);
    }

    private initialize(): void
    {
        if(this._initialized || !this._texture) return;

        this._width = this._texture.width;
        this._height = this._texture.height;

        this._initialized = true;
    }

    public get name(): string
    {
        return this._name;
    }

    public get source(): string | null
    {
        return this._source;
    }

    public get texture(): Texture | null
    {
        return this._texture;
    }

    public get usesPalette(): boolean
    {
        return this._usesPalette;
    }

    public get x(): number
    {
        return this._x;
    }

    public get y(): number
    {
        return this._y;
    }

    public get width(): number
    {
        this.initialize();

        return this._width;
    }

    public get height(): number
    {
        this.initialize();

        return this._height;
    }

    public get offsetX(): number
    {
        if(!this._flipH) return this._x;

        return (-(this._x));
    }

    public get offsetY(): number
    {
        if(!this._flipV) return this._y;

        return (-(this._y));
    }

    public get flipH(): boolean
    {
        return this._flipH;
    }

    public get flipV(): boolean
    {
        return this._flipV;
    }

    public get rectangle(): Rectangle
    {
        if(!this._rectangle) this._rectangle = new Rectangle(0, 0, this.width, this.height);

        return this._rectangle;
    }
}
