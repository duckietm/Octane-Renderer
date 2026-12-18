import { IVector3D } from '@octane/api';
import { Vector3d } from '@octane/utils';

export class RoomPlaneBitmapMaskData
{
    public static WINDOW: string = 'window';
    public static HOLE: string = 'hole';

    private _loc: Vector3d | null = null;
    private _type: string | null = '';
    private _category: string = '';

    constructor(type: string | null, loc: IVector3D | null, category: string)
    {
        this.type = type;
        this.loc = loc;
        this.category = category;
    }

    public get loc(): IVector3D
    {
        if(!this._loc) throw new Error('RoomPlaneBitmapMaskData is disposed');

        return this._loc;
    }

    public set loc(location: IVector3D | null)
    {
        if(!this._loc) this._loc = new Vector3d();

        this._loc.assign(location);
    }

    public get type(): string | null
    {
        return this._type;
    }

    public set type(type: string | null)
    {
        this._type = type;
    }

    public get category(): string
    {
        return this._category;
    }

    public set category(category: string)
    {
        this._category = category;
    }

    public dispose(): void
    {
        this._loc = null;
    }
}
