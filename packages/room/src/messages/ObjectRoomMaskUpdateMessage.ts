import { IVector3D } from '@octane/api';
import { Vector3d } from '@octane/utils';
import { RoomObjectUpdateMessage } from './RoomObjectUpdateMessage';

export class ObjectRoomMaskUpdateMessage extends RoomObjectUpdateMessage
{
    public static ADD_MASK: string = 'RORMUM_ADD_MASK';
    public static REMOVE_MASK: string = 'RORMUM_REMOVE_MASK';
    public static DOOR: string = 'door';
    public static WINDOW: string = 'window';
    public static HOLE: string = 'hole';

    private _type: string;
    private _maskId: string;
    private _maskType: string | null;
    private _maskLocation: IVector3D | null;
    private _maskCategory: string;

    constructor(type: string, maskId: string, maskType: string | null = null, maskLocation: IVector3D | null = null, maskCategory: string = 'window')
    {
        super(null, null);

        this._type = type;
        this._maskId = maskId;
        this._maskType = maskType;
        this._maskLocation = maskLocation ? new Vector3d(maskLocation.x, maskLocation.y, maskLocation.z) : null;
        this._maskCategory = maskCategory;
    }

    public get type(): string
    {
        return this._type;
    }

    public get maskId(): string
    {
        return this._maskId;
    }

    public get maskType(): string | null
    {
        return this._maskType;
    }

    public get maskLocation(): IVector3D | null
    {
        return this._maskLocation;
    }

    public get maskCategory(): string
    {
        return this._maskCategory;
    }
}
