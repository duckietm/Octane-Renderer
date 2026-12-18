import { IVector3D } from '@octane/api';
import { RoomObjectUpdateMessage } from './RoomObjectUpdateMessage';

export class ObjectTileCursorUpdateMessage extends RoomObjectUpdateMessage
{
    private _height: number;
    private _sourceEventId: string | null;
    private _visible: boolean;
    private _toggleVisibility: boolean;

    constructor(location: IVector3D | null, height: number, visible: boolean, sourceEventId: string | null, toggleVisibility: boolean = false)
    {
        super(location, null);

        this._height = height;
        this._visible = visible;
        this._sourceEventId = sourceEventId;
        this._toggleVisibility = toggleVisibility;
    }

    public get height(): number
    {
        return this._height;
    }

    public get visible(): boolean
    {
        return this._visible;
    }

    public get sourceEventId(): string | null
    {
        return this._sourceEventId;
    }

    public get toggleVisibility(): boolean
    {
        return this._toggleVisibility;
    }
}
