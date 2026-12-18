import { TextureSource } from 'pixi.js';

export type DprScaleMode = 'nearest' | 'linear';

export const GetDesiredScaleMode = (): DprScaleMode => 'nearest';

/**
 * The render resolution of the main canvas: the device pixel ratio on a whole-number ratio, the whole number below a
 * fractional one. `maxResolution` (optional, a whole number of at least 1) caps it, for a client that wants fewer
 * pixels on a dense screen: room art is drawn at whole CSS-pixel scales, so a capped canvas the browser enlarges keeps
 * every art pixel the same block of device pixels; only filtered edges get coarser. Leaving it out keeps the old answer.
 */
export const GetDesiredResolution = (maxResolution?: number): number =>
{
    const dpr = window.devicePixelRatio || 1;
    const nearest = Math.round(dpr);
    const resolution = (Math.abs(dpr - nearest) < 0.001) ? Math.max(1, nearest) : Math.max(1, Math.floor(dpr));

    if((maxResolution === undefined) || !Number.isFinite(maxResolution) || (maxResolution < 1)) return resolution;

    return Math.min(resolution, Math.floor(maxResolution));
};

export const StartDprRenderingModeWatcher = (): void =>
{
    TextureSource.defaultOptions.scaleMode = GetDesiredScaleMode();

    if(typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const watch = (): void =>
    {
        const media = window.matchMedia(`(resolution: ${ window.devicePixelRatio }dppx)`);

        const onChange = (): void =>
        {
            media.removeEventListener('change', onChange);

            window.dispatchEvent(new Event('resize'));

            watch();
        };

        media.addEventListener('change', onChange);
    };

    watch();
};
