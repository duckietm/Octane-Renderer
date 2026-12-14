import { GetTickerTime } from '@octane/utils';

export const SCREEN_EFFECT_STATE_NOT_INITIALIZED = 0;
export const SCREEN_EFFECT_STATE_START_DELAY = 1;
export const SCREEN_EFFECT_STATE_RUNNING = 2;
export const SCREEN_EFFECT_STATE_OVER = 3;

/** A room screen effect: it starts after `delay` ms, runs for `duration` ms and is shown only while turned on. */
export class ScreenEffectTimer
{
    private _state: number = SCREEN_EFFECT_STATE_NOT_INITIALIZED;
    private _visualizationOn: boolean = false;
    private _startTime: number = 0;
    private _delay: number = 20000;
    private _duration: number = 5000;
    private _stopTimer: ReturnType<typeof setTimeout> | null = null;

    public init(delay: number, duration: number): void
    {
        // A timer left from the previous effect would end this one on the old duration.
        this.turnVisualizationOff();

        this._delay = delay;
        this._duration = duration;
        this._startTime = GetTickerTime();
        this._state = SCREEN_EFFECT_STATE_START_DELAY;
    }

    public turnVisualizationOn(): void
    {
        if((this._state === SCREEN_EFFECT_STATE_NOT_INITIALIZED) || (this._state === SCREEN_EFFECT_STATE_OVER)) return;

        if(!this._stopTimer) this._stopTimer = setTimeout(() => this.turnVisualizationOff(), this._duration);

        const elapsed = (GetTickerTime() - this._startTime);

        if(elapsed > (this._delay + this._duration))
        {
            this._state = SCREEN_EFFECT_STATE_OVER;

            return;
        }

        this._visualizationOn = true;
        this._state = (elapsed < this._delay) ? SCREEN_EFFECT_STATE_START_DELAY : SCREEN_EFFECT_STATE_RUNNING;
    }

    public turnVisualizationOff(): void
    {
        this._visualizationOn = false;

        if(this._stopTimer) clearTimeout(this._stopTimer);

        this._stopTimer = null;
    }

    public isVisualizationOn(): boolean
    {
        return (this._visualizationOn && ((this._state === SCREEN_EFFECT_STATE_START_DELAY) || (this._state === SCREEN_EFFECT_STATE_RUNNING)));
    }
}
