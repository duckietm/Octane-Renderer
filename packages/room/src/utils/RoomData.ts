import { RoomMapData } from '../object';

export class RoomData
{
    private _roomId: number;
    private _data: RoomMapData | null;
    private _floorType: string | null = null;
    private _wallType: string | null = null;
    private _landscapeType: string | null = null;

    constructor(roomId: number, data: RoomMapData | null)
    {
        this._roomId = roomId;
        this._data = data;
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    public get data(): RoomMapData | null
    {
        return this._data;
    }

    public get floorType(): string | null
    {
        return this._floorType;
    }

    public set floorType(type: string | null)
    {
        this._floorType = type;
    }

    public get wallType(): string | null
    {
        return this._wallType;
    }

    public set wallType(type: string | null)
    {
        this._wallType = type;
    }

    public get landscapeType(): string | null
    {
        return this._landscapeType;
    }

    public set landscapeType(type: string | null)
    {
        this._landscapeType = type;
    }
}
