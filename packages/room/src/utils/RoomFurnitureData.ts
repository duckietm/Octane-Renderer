import { IObjectData, IVector3D } from '@octane/api';
import { Vector3d } from '@octane/utils';

export class RoomFurnitureData
{
    private _id: number;
    private _typeId: number;
    private _type: string | null;
    private _location: IVector3D;
    private _direction: IVector3D;
    private _state: number;
    private _data: IObjectData | null;
    private _extra: number;
    private _expiryTime: number;
    private _usagePolicy: number;
    private _ownerId: number;
    private _ownerName: string;
    private _synchronized: boolean;
    private _realRoomObject: boolean;
    private _sizeZ: number;
    private _allowStack: boolean;
    private _allowSit: boolean;
    private _allowLay: boolean;
    private _allowWalk: boolean;
    private _dimensionsX: number;
    private _dimensionsY: number;
    private _teleportTargetId: number;

    constructor(id: number, typeId: number, type: string | null, location: IVector3D | null, direction: IVector3D | null, state: number, objectData: IObjectData | null, extra: number = NaN, expires: number = -1, usagePolicy: number = 0, ownerId: number = 0, ownerName: string = '', synchronized: boolean = true, realRoomObject: boolean = true, sizeZ: number = -1, allowStack: boolean = false, allowSit: boolean = false, allowLay: boolean = false, allowWalk: boolean = false, dimensionsX: number = 0, dimensionsY: number = 0, teleportTargetId: number = 0)
    {
        this._id = id;
        this._typeId = typeId;
        this._type = type;
        this._state = state;
        this._data = objectData;
        this._extra = extra;
        this._expiryTime = expires;
        this._usagePolicy = usagePolicy;
        this._ownerId = ownerId;
        this._ownerName = ownerName;
        this._synchronized = synchronized;
        this._realRoomObject = realRoomObject;
        this._sizeZ = sizeZ;
        this._allowStack = allowStack;
        this._allowSit = allowSit;
        this._allowLay = allowLay;
        this._allowWalk = allowWalk;
        this._dimensionsX = dimensionsX;
        this._dimensionsY = dimensionsY;
        this._teleportTargetId = teleportTargetId;

        this._location = new Vector3d();
        this._direction = new Vector3d();

        this._location.assign(location);
        this._direction.assign(direction);
    }

    /** A move, turn or roll that arrived before the object was built: it is built where the furni is now. */
    public updatePlace(location: IVector3D | null, direction: IVector3D | null): void
    {
        if(location) this._location.assign(location);
        if(direction) this._direction.assign(direction);
    }

    /** A state change that arrived before the object was built. An extra of null keeps the one it had. */
    public updateState(state: number, data: IObjectData | null, extra: number | null = null): void
    {
        this._state = state;

        if(data) this._data = data;
        if((extra !== null) && (extra !== undefined)) this._extra = extra;
    }

    public set sizeZ(height: number)
    {
        this._sizeZ = height;
    }

    public set expiryTime(expires: number)
    {
        this._expiryTime = expires;
    }

    public get id(): number
    {
        return this._id;
    }

    public get typeId(): number
    {
        return this._typeId;
    }

    public get type(): string | null
    {
        return this._type;
    }

    public get location(): IVector3D
    {
        return this._location;
    }

    public get direction(): IVector3D
    {
        return this._direction;
    }

    public get state(): number
    {
        return this._state;
    }

    public get data(): IObjectData | null
    {
        return this._data;
    }

    public get extra(): number
    {
        return this._extra;
    }

    public get expiryTime(): number
    {
        return this._expiryTime;
    }

    public get usagePolicy(): number
    {
        return this._usagePolicy;
    }

    public get ownerId(): number
    {
        return this._ownerId;
    }

    public get ownerName(): string
    {
        return this._ownerName;
    }

    public get synchronized(): boolean
    {
        return this._synchronized;
    }

    public get realRoomObject(): boolean
    {
        return this._realRoomObject;
    }

    public get sizeZ(): number
    {
        return this._sizeZ;
    }

    public get allowStack(): boolean
    {
        return this._allowStack;
    }

    public get allowSit(): boolean
    {
        return this._allowSit;
    }

    public get allowLay(): boolean
    {
        return this._allowLay;
    }

    public get allowWalk(): boolean
    {
        return this._allowWalk;
    }

    public get dimensionsX(): number
    {
        return this._dimensionsX;
    }

    public get dimensionsY(): number
    {
        return this._dimensionsY;
    }

    public get teleportTargetId(): number
    {
        return this._teleportTargetId;
    }
}
