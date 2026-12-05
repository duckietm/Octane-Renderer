/**
 * Drag to turn (client build 116): a press held on the own avatar and then dragged sideways turns it where it
 * stands. The press must be held a moment first, so a quick drag still drags the room. From the point where the
 * drag began to count, every {@link AvatarTurnTracker.STEP_DISTANCE} px turns the avatar one eighth, clockwise
 * when dragged to the right. Pure: the engine passes the points, times and the avatar's directions.
 */
export class AvatarTurnTracker
{
    /** How long, in ms, the press is held before a drag turns the avatar instead of dragging the room. */
    public static readonly HOLD_MS = 250;
    /** How far, in px, the pointer moves from the press before the drag counts. */
    public static readonly START_DISTANCE = 4;
    /** How far, in px, the drag goes for each eighth of a turn. */
    public static readonly STEP_DISTANCE = 50;

    private _startX: number = NaN;
    private _startY: number = NaN;
    private _direction: number = -1;
    private _cancelled: boolean = false;

    constructor(
        private readonly _pressX: number,
        private readonly _pressY: number,
        private readonly _pressTime: number,
        public readonly bodyDirection: number,
        public readonly headDirection: number)
    {}

    /** The direction (0-7) the drag turns the avatar to, or -1 while it turns nothing. */
    public move(x: number, y: number, time: number): number
    {
        if(this._cancelled) return -1;

        if(isNaN(this._startX))
        {
            if(Math.hypot((x - this._pressX), (y - this._pressY)) < AvatarTurnTracker.START_DISTANCE) return -1;

            if((time - this._pressTime) < AvatarTurnTracker.HOLD_MS)
            {
                this._cancelled = true;

                return -1;
            }

            this._startX = x;
            this._startY = y;
        }

        const dx = (x - this._startX);
        const length = Math.hypot(dx, (y - this._startY));
        const steps = Math.floor(((dx < 0) ? -length : length) / AvatarTurnTracker.STEP_DISTANCE);
        const start = Math.round(this.bodyDirection / 45);

        this._direction = ((((start + steps) % 8) + 8) % 8);

        return this._direction;
    }

    /** The direction the avatar was last turned to, -1 before the drag turned it. */
    public get direction(): number
    {
        return this._direction;
    }

    /** The drag came too soon after the press: the room drags instead. */
    public get cancelled(): boolean
    {
        return this._cancelled;
    }

    /** The tile next to x, y in a direction: 0 north (y - 1), 2 east (x + 1), 4 south, 6 west, odd ones between. */
    public static tileTowards(x: number, y: number, direction: number): { x: number; y: number }
    {
        const angle = ((direction * Math.PI) / 4);

        return { x: (x + Math.round(Math.sin(angle))), y: (y - Math.round(Math.cos(angle))) };
    }
}
