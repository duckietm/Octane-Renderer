import { IRoomObjectController, IVector3D } from '@octane/api';
import { ObjectMoveUpdateMessage } from './ObjectMoveUpdateMessage';

export class ObjectAvatarUpdateMessage extends ObjectMoveUpdateMessage
{
    private _headDirection: number;
    private _canStandUp: boolean;
    private _baseY: number;

    constructor(location: IVector3D | null, targetLocation: IVector3D | null, direction: IVector3D | null, headDirection: number, canStandUp: boolean, baseY: number, isSlide: boolean = false, duration: number = ObjectMoveUpdateMessage.DEFAULT_DURATION, anchorObject: IRoomObjectController | null = null, anchorOffset: IVector3D | null = null)
    {
        super(location, targetLocation, direction, isSlide, duration, 0, anchorObject, anchorOffset);

        this._headDirection = headDirection;
        this._canStandUp = canStandUp;
        this._baseY = baseY;
    }

    public get headDirection(): number
    {
        return this._headDirection;
    }

    public get canStandUp(): boolean
    {
        return this._canStandUp;
    }

    public get baseY(): number
    {
        return this._baseY;
    }
}
