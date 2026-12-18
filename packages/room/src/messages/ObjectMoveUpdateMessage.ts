import { IRoomObjectController, IVector3D } from '@octane/api';
import { RoomObjectUpdateMessage } from './RoomObjectUpdateMessage';

export class ObjectMoveUpdateMessage extends RoomObjectUpdateMessage
{
    public static DEFAULT_DURATION: number = 500;

    private _targetLocation: IVector3D | null;
    private _isSlide: boolean;
    private _duration: number;
    private _elapsed: number;
    private _anchorObject: IRoomObjectController | null;
    private _anchorOffset: IVector3D | null;

    constructor(location: IVector3D | null, targetLocation: IVector3D | null, direction: IVector3D | null, isSlide: boolean = false, duration: number = ObjectMoveUpdateMessage.DEFAULT_DURATION, elapsed: number = 0, anchorObject: IRoomObjectController | null = null, anchorOffset: IVector3D | null = null)
    {
        super(location, direction);

        this._targetLocation = targetLocation;
        this._isSlide = isSlide;
        this._duration = duration;
        this._elapsed = elapsed;
        this._anchorObject = anchorObject;
        this._anchorOffset = anchorOffset;
    }

    public get targetLocation(): IVector3D | null
    {
        if(!this._targetLocation) return this.location;

        return this._targetLocation;
    }

    public get isSlide(): boolean
    {
        return this._isSlide;
    }

    public get duration(): number
    {
        return this._duration;
    }

    public get elapsed(): number
    {
        return this._elapsed;
    }

    public get anchorObject(): IRoomObjectController | null
    {
        return this._anchorObject;
    }

    public get anchorOffset(): IVector3D | null
    {
        return this._anchorOffset;
    }
}
