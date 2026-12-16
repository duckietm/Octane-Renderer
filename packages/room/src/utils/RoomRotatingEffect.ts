import { SCREEN_EFFECT_STATE_NOT_INITIALIZED, SCREEN_EFFECT_STATE_OVER, SCREEN_EFFECT_STATE_RUNNING, SCREEN_EFFECT_STATE_START_DELAY, ScreenEffectTimer } from './ScreenEffectTimer';

export class RoomRotatingEffect
{
    public static STATE_NOT_INITIALIZED: number = SCREEN_EFFECT_STATE_NOT_INITIALIZED;
    public static STATE_START_DELAY: number = SCREEN_EFFECT_STATE_START_DELAY;
    public static STATE_RUNNING: number = SCREEN_EFFECT_STATE_RUNNING;
    public static STATE_OVER: number = SCREEN_EFFECT_STATE_OVER;

    private static _timer: ScreenEffectTimer = new ScreenEffectTimer();

    public static init(delay: number, duration: number): void
    {
        this._timer.init(delay, duration);
    }

    public static turnVisualizationOn(): void
    {
        this._timer.turnVisualizationOn();
    }

    public static turnVisualizationOff(): void
    {
        this._timer.turnVisualizationOff();
    }

    public static isVisualizationOn(): boolean
    {
        return this._timer.isVisualizationOn();
    }
}
