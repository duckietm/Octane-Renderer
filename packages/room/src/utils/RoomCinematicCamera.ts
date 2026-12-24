import { ICinematicCameraPermissions } from '@octane/api';

/**
 * The easing ids of the wired cinematic move (op 72 param 1), as the official client lists them: 0 is unset and
 * moves linearly like 1.
 */
export const CinematicCameraEasing = {
    LINEAR: 1,
    EASE_IN: 2,
    EASE_OUT: 3,
    EASE_IN_OUT: 4
} as const;

/** The eased share (0 to 1) of a move that is `progress` (0 to 1) of the way through. */
export const applyCinematicEasing = (easing: number, progress: number): number =>
{
    const t = Math.min(1, Math.max(0, progress));

    switch(easing)
    {
        case CinematicCameraEasing.EASE_IN:
            return (t * t * t);
        case CinematicCameraEasing.EASE_OUT:
            return (((t - 1) * (t - 1) * (t - 1)) + 1);
        case CinematicCameraEasing.EASE_IN_OUT:
            if(t < 0.5) return ((2 * t) * (2 * t) * (2 * t) * 0.5);

            return (((((2 * t) - 2) * ((2 * t) - 2) * ((2 * t) - 2)) + 1) * 0.5) + 0.5;
        default:
            return t;
    }
};

/**
 * The room-local point (unscaled geometry screen space, as `IRoomGeometry.getScreenPoint` returns it) that is in the
 * middle of a canvas of `viewport` pixels shown at `offset` with the signed display scale `displayScale`. A canvas
 * draws a point `p` at `offset + displayScale * (p + trunc(viewport / 2))`.
 */
export const cinematicFocusFromOffset = (offset: number, viewport: number, displayScale: number): number =>
{
    if(displayScale === 0) return 0;

    return (((viewport / 2) - offset) / displayScale) - Math.trunc(viewport / 2);
};

/** The canvas offset that puts the room-local `focus` in the middle of a canvas of `viewport` pixels. */
export const cinematicOffsetForFocus = (focus: number, viewport: number, displayScale: number): number =>
{
    return ((viewport / 2) - (displayScale * (focus + Math.trunc(viewport / 2))));
};

/** Where the cinematic camera looks this frame: scale, the room-local centre and the shake on top, in screen pixels. */
export interface CinematicCameraFrame
{
    scale: number;
    focusX: number;
    focusY: number;
    shakeX: number;
    shakeY: number;
    /** The zoom back of a stop has ended: the normal camera takes over again. */
    released: boolean;
}

/** The object a cinematic follow keeps in the middle. */
export interface CinematicCameraFollowTarget
{
    objectId: number;
    category: number;
}

interface CinematicZoom
{
    from: number;
    to: number;
    start: number;
    duration: number;
}

interface CinematicMove
{
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    start: number;
    duration: number;
    easing: number;
}

interface CinematicShake
{
    strength: number;
    start: number;
    duration: number;
}

interface CinematicView
{
    scale: number;
    focusX: number;
    focusY: number;
}

interface CinematicRestore
{
    fromX: number;
    fromY: number;
}

const DEFAULT_PERMISSIONS: Readonly<ICinematicCameraPermissions> = Object.freeze({
    allowWalking: false,
    allowUserZoom: false,
    allowClickUsers: false,
    allowClickFurni: false
});

/**
 * The wired cinematic camera of one room (official client `CinematicCameraController`): who controls the camera and
 * how it moves. It only does the arithmetic; the room engine reads a frame from it every tick and puts it on the canvas.
 *
 * Taking control remembers the view; move (72), follow (73), zoom (74) and shake (71) only work while controlled; a
 * stop (70) zooms back to the remembered scale and centre over its duration, during which the viewer may do anything
 * again, and then the normal camera takes over.
 */
export class RoomCinematicCamera
{
    public static MIN_SCALE: number = 0.5;
    public static MAX_SCALE: number = 16;
    public static MIN_MOVE_DURATION: number = 100;
    /** How quickly a follow closes the distance (per second), and the least it moves (screen pixels per second). */
    public static FOLLOW_RESPONSE: number = 6;
    public static FOLLOW_MIN_SPEED: number = 60;

    private _controlled: boolean = false;
    private _restoring: CinematicRestore | null = null;
    private _permissions: ICinematicCameraPermissions = { ...DEFAULT_PERMISSIONS };
    private _saved: CinematicView | null = null;
    private _scale: number = 1;
    private _focusX: number = 0;
    private _focusY: number = 0;
    private _zoom: CinematicZoom | null = null;
    private _move: CinematicMove | null = null;
    private _follow: CinematicCameraFollowTarget | null = null;
    private _shake: CinematicShake | null = null;
    private _sway: number = 0;
    private _swayStart: number = 0;
    private _shownX: number = 0;
    private _shownY: number = 0;
    private _lastStep: number | null = null;

    public static clampScale(scale: number): number
    {
        if(!Number.isFinite(scale)) return 1;

        return Math.min(RoomCinematicCamera.MAX_SCALE, Math.max(RoomCinematicCamera.MIN_SCALE, scale));
    }

    /**
     * Takes the camera from the viewer. The first take remembers the view it starts from; taking it again while
     * controlled or zooming back keeps that view, and a zoom back in progress stops where it is.
     */
    public take(scale: number, focusX: number, focusY: number): void
    {
        if(!this._controlled && !this._restoring)
        {
            this._saved = { scale, focusX, focusY };
            this._scale = scale;
            this._focusX = focusX;
            this._focusY = focusY;
        }

        if(this._restoring)
        {
            this._restoring = null;
            this._zoom = null;
        }

        this._controlled = true;
    }

    public setPermissions(permissions: Partial<ICinematicCameraPermissions>): void
    {
        this._permissions = { ...this._permissions, ...permissions };
    }

    /**
     * Op 70: gives the camera back, zooming (log-linearly) to the remembered scale and centre over `durationMs`. Move,
     * follow and shake end at once. False when the camera was not controlled.
     */
    public stop(durationMs: number, now: number): boolean
    {
        if(!this._controlled) return false;

        this._controlled = false;
        this._move = null;
        this._follow = null;
        this._shake = null;
        this._sway = 0;

        const saved = this._saved;

        if(!saved)
        {
            this._restoring = null;
            this._zoom = null;

            return true;
        }

        this._restoring = { fromX: this._focusX, fromY: this._focusY };
        this._zoom = { from: this._scale, to: saved.scale, start: now, duration: Math.max(0, durationMs) };

        return true;
    }

    /** Op 74: zooms to `scale` (1 is the normal view) over `durationMs`, log-linearly; 0 is at once. */
    public zoomTo(scale: number, durationMs: number, now: number): boolean
    {
        if(!this._controlled) return false;

        const target = RoomCinematicCamera.clampScale(scale);

        if(durationMs <= 0)
        {
            this._zoom = null;
            this._scale = target;

            return true;
        }

        this._zoom = { from: this._scale, to: target, start: now, duration: durationMs };

        return true;
    }

    /** Op 72: moves the centre to a room-local point over `durationMs` (at least 100) with an easing id. Ends a follow. */
    public moveTo(focusX: number, focusY: number, durationMs: number, easing: number, now: number): boolean
    {
        if(!this._controlled) return false;

        this._follow = null;
        this._move = {
            fromX: this._focusX,
            fromY: this._focusY,
            toX: focusX,
            toY: focusY,
            start: now,
            duration: Math.max(RoomCinematicCamera.MIN_MOVE_DURATION, durationMs),
            easing
        };

        return true;
    }

    /** Op 73: keeps a room object in the middle until it is gone. Ends a move. */
    public follow(objectId: number, category: number): boolean
    {
        if(!this._controlled) return false;

        this._move = null;
        this._follow = { objectId, category };

        return true;
    }

    /** Op 71: shakes the view by up to `strength` pixels (times the scale), fading out over `durationMs`. */
    public shake(strength: number, durationMs: number, now: number): boolean
    {
        if(!this._controlled) return false;

        this._shake = ((durationMs > 0) && (strength > 0)) ? { strength, start: now, duration: durationMs } : null;

        return true;
    }

    /**
     * The dizziness fx: the view sways as strongly as `level` (0 to 1, times the scale) until it is set to 0. The sway
     * begins in the middle: its rhythm runs from the moment it started.
     */
    public sway(level: number, now: number): boolean
    {
        if(!this._controlled) return false;

        const next = Math.min(1, Math.max(0, level));

        if((this._sway === 0) && (next > 0)) this._swayStart = now;

        this._sway = next;

        return true;
    }

    /** The viewer zoomed (when allowed): a running camera zoom ends and the view stays where the viewer put it. */
    public userZoom(scale: number, focusX: number, focusY: number): void
    {
        this._zoom = null;
        this._scale = scale;
        this._focusX = focusX;
        this._focusY = focusY;
    }

    /**
     * Works out the frame at `now`. `followPoint` is the room-local centre of the followed object, or null when it is
     * gone (the follow then ends).
     */
    public step(now: number, followPoint: { x: number; y: number } | null): CinematicCameraFrame
    {
        const elapsed = (this._lastStep === null) ? 0 : Math.max(0, (now - this._lastStep));

        this._lastStep = now;

        let released = false;

        const zoom = this._zoom;

        if(zoom)
        {
            const progress = (zoom.duration <= 0) ? 1 : Math.min(1, Math.max(0, ((now - zoom.start) / zoom.duration)));

            this._scale = Math.exp(Math.log(zoom.from) + ((Math.log(zoom.to) - Math.log(zoom.from)) * progress));

            const restoring = this._restoring;
            const saved = this._saved;

            if(restoring && saved)
            {
                this._focusX = (restoring.fromX + ((saved.focusX - restoring.fromX) * progress));
                this._focusY = (restoring.fromY + ((saved.focusY - restoring.fromY) * progress));
            }

            if(progress >= 1)
            {
                this._scale = zoom.to;
                this._zoom = null;

                if(restoring) released = true;
            }
        }
        else if(this._restoring)
        {
            released = true;
        }

        const move = this._move;

        if(move)
        {
            const progress = Math.min(1, Math.max(0, ((now - move.start) / move.duration)));
            const eased = applyCinematicEasing(move.easing, progress);

            this._focusX = (move.fromX + ((move.toX - move.fromX) * eased));
            this._focusY = (move.fromY + ((move.toY - move.fromY) * eased));

            if(progress >= 1) this._move = null;
        }

        if(this._follow)
        {
            if(!followPoint)
            {
                this._follow = null;
            }
            else
            {
                this.stepFollow(followPoint, elapsed);
            }
        }

        let shakeX = 0;
        let shakeY = 0;

        const shake = this._shake;

        if(shake)
        {
            const time = (now - shake.start);

            if(time >= shake.duration)
            {
                this._shake = null;
            }
            else
            {
                const amount = (shake.strength * this._scale * (1 - (time / shake.duration)));

                shakeX = Math.round(Math.sin(time * 0.113) * amount);
                shakeY = Math.round(Math.sin((time * 0.157) + 1.3) * amount);
            }
        }

        if(this._sway > 0)
        {
            const amount = (this._sway * this._scale);
            const time = (now - this._swayStart);

            shakeX += Math.round(Math.sin(time * 0.0018) * 36 * amount);
            shakeY += Math.round(Math.sin(time * 0.0024) * 18 * amount);
        }

        this._shownX = shakeX;
        this._shownY = shakeY;

        if(released)
        {
            const saved = this._saved;

            if(saved)
            {
                this._scale = saved.scale;
                this._focusX = saved.focusX;
                this._focusY = saved.focusY;
            }

            this._restoring = null;
            this._saved = null;
            this._permissions = { ...DEFAULT_PERMISSIONS };
        }

        return { scale: this._scale, focusX: this._focusX, focusY: this._focusY, shakeX, shakeY, released };
    }

    private stepFollow(followPoint: { x: number; y: number }, elapsed: number): void
    {
        const deltaX = (followPoint.x - this._focusX);
        const deltaY = (followPoint.y - this._focusY);
        const distance = (Math.hypot(deltaX, deltaY) * this._scale);

        if(distance <= 0) return;

        const seconds = (elapsed / 1000);
        const factor = Math.min(1, Math.max((1 - Math.exp(-RoomCinematicCamera.FOLLOW_RESPONSE * seconds)), ((RoomCinematicCamera.FOLLOW_MIN_SPEED * seconds) / distance)));

        this._focusX += (deltaX * factor);
        this._focusY += (deltaY * factor);
    }

    /** The view to go back to at once (a release without a zoom back); forgets everything. */
    public release(): CinematicView | null
    {
        const saved = this._saved;

        this._controlled = false;
        this._restoring = null;
        this._saved = null;
        this._zoom = null;
        this._move = null;
        this._follow = null;
        this._shake = null;
        this._sway = 0;
        this._shownX = 0;
        this._shownY = 0;
        this._lastStep = null;
        this._permissions = { ...DEFAULT_PERMISSIONS };

        return saved;
    }

    /** The camera is wired's: the viewer's restrictions apply. */
    public get controlled(): boolean
    {
        return this._controlled;
    }

    /** A stop is zooming back: the camera is still driven, but the viewer may do anything again. */
    public get restoring(): boolean
    {
        return (this._restoring !== null);
    }

    /** Controlled or zooming back: the normal camera must leave the canvas alone. */
    public get active(): boolean
    {
        return (this._controlled || (this._restoring !== null));
    }

    public get permissions(): Readonly<ICinematicCameraPermissions>
    {
        return this._permissions;
    }

    public get followTarget(): CinematicCameraFollowTarget | null
    {
        return this._follow;
    }

    /** How far shake and sway moved the last frame off its centre, in screen pixels. */
    public get shownX(): number
    {
        return this._shownX;
    }

    public get shownY(): number
    {
        return this._shownY;
    }

    public get scale(): number
    {
        return this._scale;
    }

    public get focusX(): number
    {
        return this._focusX;
    }

    public get focusY(): number
    {
        return this._focusY;
    }

    /** The view a stop goes back to, or null when nothing was taken. */
    public get savedScale(): number | null
    {
        return this._saved ? this._saved.scale : null;
    }
}
