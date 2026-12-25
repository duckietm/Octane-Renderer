import { RoomEngineEvent } from './RoomEngineEvent';

export class RoomEngineObjectEvent extends RoomEngineEvent
{
    public static SELECTED: string = 'REOE_SELECTED';
    public static DESELECTED: string = 'REOE_DESELECTED';
    public static ADDED: string = 'REOE_ADDED';
    public static REMOVED: string = 'REOE_REMOVED';
    public static PLACED: string = 'REOE_PLACED';
    public static PLACED_ON_USER: string = 'REOE_PLACED_ON_USER';
    public static CONTENT_UPDATED: string = 'REOE_CONTENT_UPDATED';
    public static REQUEST_MOVE: string = 'REOE_REQUEST_MOVE';
    public static REQUEST_ROTATE: string = 'REOE_REQUEST_ROTATE';
    public static REQUEST_MANIPULATION: string = 'REOE_REQUEST_MANIPULATION';
    public static REQUEST_PICKUP: string = 'REOE_REQUEST_PICKUP';
    public static MOUSE_ENTER: string = 'REOE_MOUSE_ENTER';
    public static MOUSE_LEAVE: string = 'REOE_MOUSE_LEAVE';
    public static DOUBLE_CLICK: string = 'REOE_DOUBLE_CLICK';

    private _objectId: number;
    private _category: number;
    private _modifierKey: boolean;

    constructor(type: string, roomId: number, objectId: number, category: number, modifierKey: boolean = false)
    {
        super(type, roomId);

        this._objectId = objectId;
        this._category = category;
        this._modifierKey = modifierKey;
    }

    public get objectId(): number
    {
        return this._objectId;
    }

    public get category(): number
    {
        return this._category;
    }

    /** Alt, Ctrl or Shift was held with the click (AIR passes it with SELECTED). */
    public get modifierKey(): boolean
    {
        return this._modifierKey;
    }
}
