import { IObjectData, ISelectedRoomObjectData, IVector3D } from '@octane/api';
import { Vector3d } from '@octane/utils';

export class SelectedRoomObjectData implements ISelectedRoomObjectData
{
    private _id: number = 0;
    private _category: number = 0;
    private _operation: string | null = '';
    private _loc: IVector3D | null = null;
    private _dir: IVector3D | null = null;
    private _typeId: number = 0;
    private _instanceData: string | null = null;
    private _stuffData: IObjectData | null = null;
    private _state: number = -1;
    private _animFrame: number = -1;
    private _posture: string | null = null;

    constructor(id: number, category: number, operation: string | null, location: IVector3D | null, direction: IVector3D | null, typeId: number = 0, instanceData: string | null = null, stuffData: IObjectData | null = null, state: number = -1, frameNumber: number = -1, posture: string | null = null)
    {
        this._id = id;
        this._category = category;
        this._operation = operation;
        const loc = new Vector3d();
        loc.assign(location);
        this._loc = loc;
        const dir = new Vector3d();
        dir.assign(direction);
        this._dir = dir;
        this._typeId = typeId;
        this._instanceData = instanceData;
        this._stuffData = stuffData;
        this._state = state;
        this._animFrame = frameNumber;
        this._posture = posture;
    }

    public get id(): number
    {
        return this._id;
    }

    public get category(): number
    {
        return this._category;
    }

    public get operation(): string | null
    {
        return this._operation;
    }

    public get loc(): IVector3D | null
    {
        return this._loc;
    }

    public get dir(): IVector3D | null
    {
        return this._dir;
    }

    public get typeId(): number
    {
        return this._typeId;
    }

    public get instanceData(): string | null
    {
        return this._instanceData;
    }

    public get stuffData(): IObjectData | null
    {
        return this._stuffData;
    }

    public get state(): number
    {
        return this._state;
    }

    public get animFrame(): number
    {
        return this._animFrame;
    }

    public get posture(): string | null
    {
        return this._posture;
    }

    public dispose(): void
    {
        this._loc = null;
        this._dir = null;
    }
}
