import { IVector3D } from '@octane/api';
import { RoomObjectUpdateMessage } from './RoomObjectUpdateMessage';

export class ObjectHeightUpdateMessage extends RoomObjectUpdateMessage
{
    private _height: number;

    constructor(location: IVector3D | null, direction: IVector3D | null, height: number)
    {
        super(location, direction);

        this._height = height;
    }

    public get height(): number
    {
        return this._height;
    }
}
