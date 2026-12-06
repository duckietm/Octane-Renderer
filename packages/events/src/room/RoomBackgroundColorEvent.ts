import { RoomEngineEvent } from './RoomEngineEvent';

export class RoomBackgroundColorEvent extends RoomEngineEvent
{
    public static ROOM_COLOR: string = 'REE_ROOM_COLOR';

    private _color: number;
    private _brightness: number;
    private _bgOnly: boolean;
    private _keepLights: boolean;

    constructor(roomId: number, color: number, brightness: number, bgOnly: boolean, keepLights: boolean = false)
    {
        super(RoomBackgroundColorEvent.ROOM_COLOR, roomId);

        this._keepLights = keepLights;
        this._color = color;
        this._brightness = brightness;
        this._bgOnly = bgOnly;
    }

    public get color(): number
    {
        return this._color;
    }

    public get brightness(): number
    {
        return this._brightness;
    }

    public get bgOnly(): boolean
    {
        return this._bgOnly;
    }

    /** The colour goes on every sprite but the furniture lights (`IRoomRenderingCanvas.setSpriteColor`), not over the view. */
    public get keepLights(): boolean
    {
        return this._keepLights;
    }
}
