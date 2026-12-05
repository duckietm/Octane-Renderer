import { GetTicker } from './GetTicker';

export const GetTickerTime = () => GetTicker().lastTime;

/**
 * The time a change that arrives now starts from. While the tab is hidden the browser draws no frames, so the
 * ticker's (and a room object's) last frame time stands still: a sign or expression timed from it then ended the
 * moment the tab came back. Hidden, the clock itself is used; the ticker runs on the same clock (performance.now).
 */
export const GetLiveTickerTime = (frameTime: number = GetTickerTime()): number =>
{
    if((typeof document === 'undefined') || !document.hidden || (typeof performance === 'undefined')) return frameTime;

    return Math.max(frameTime, performance.now());
};
