import { IVector3D } from '@octane/api';

export class RoomObjectUpdateMessage
{
    private _location: IVector3D | null;
    private _direction: IVector3D | null;

    constructor(location: IVector3D | null, direction: IVector3D | null)
    {
        this._location = location;
        this._direction = direction;
    }

    public get location(): IVector3D | null
    {
        return this._location;
    }

    public get direction(): IVector3D | null
    {
        return this._direction;
    }
}
