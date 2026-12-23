import { describe, expect, it } from 'vitest';
import { applyCinematicEasing, CinematicCameraEasing, cinematicFocusFromOffset, cinematicOffsetForFocus, RoomCinematicCamera } from './RoomCinematicCamera';

const controlled = (scale: number = 1, focusX: number = 0, focusY: number = 0): RoomCinematicCamera =>
{
    const camera = new RoomCinematicCamera();

    camera.take(scale, focusX, focusY);

    return camera;
};

describe('cinematic easing', () =>
{
    it('starts at 0 and ends at 1 for every easing', () =>
    {
        for(const easing of [ 0, 1, 2, 3, 4 ])
        {
            expect(applyCinematicEasing(easing, 0)).toBeCloseTo(0, 10);
            expect(applyCinematicEasing(easing, 1)).toBeCloseTo(1, 10);
        }
    });

    it('follows the official curves halfway and a quarter in', () =>
    {
        expect(applyCinematicEasing(0, 0.25)).toBe(0.25);
        expect(applyCinematicEasing(CinematicCameraEasing.LINEAR, 0.25)).toBe(0.25);
        expect(applyCinematicEasing(CinematicCameraEasing.EASE_IN, 0.5)).toBeCloseTo(0.125, 10);
        expect(applyCinematicEasing(CinematicCameraEasing.EASE_OUT, 0.5)).toBeCloseTo(0.875, 10);
        expect(applyCinematicEasing(CinematicCameraEasing.EASE_IN_OUT, 0.5)).toBeCloseTo(0.5, 10);
        expect(applyCinematicEasing(CinematicCameraEasing.EASE_IN_OUT, 0.25)).toBeCloseTo(0.0625, 10);
        expect(applyCinematicEasing(CinematicCameraEasing.EASE_IN_OUT, 0.75)).toBeCloseTo(0.9375, 10);
    });

    it('clamps the progress', () =>
    {
        expect(applyCinematicEasing(CinematicCameraEasing.EASE_OUT, 2)).toBe(1);
        expect(applyCinematicEasing(CinematicCameraEasing.EASE_IN, -1)).toBe(0);
    });
});

describe('cinematic focus and canvas offset', () =>
{
    it('round-trips between the centre of the view and the canvas offset at any scale and flip', () =>
    {
        for(const displayScale of [ 1, 2, 0.5, -1, -3 ])
        {
            const offset = cinematicOffsetForFocus(120, 801, displayScale);

            expect(cinematicFocusFromOffset(offset, 801, displayScale)).toBeCloseTo(120, 10);
        }
    });

    it('puts the room origin in the middle of an unscaled canvas at offset 0', () =>
    {
        expect(cinematicOffsetForFocus(0, 800, 1)).toBe(0);
        expect(cinematicOffsetForFocus(0, 800, 2)).toBe(-400);
    });
});

describe('RoomCinematicCamera', () =>
{
    it('ignores move, follow, zoom and shake until the camera is taken', () =>
    {
        const camera = new RoomCinematicCamera();

        expect(camera.moveTo(10, 10, 500, 1, 0)).toBe(false);
        expect(camera.follow(1, 100)).toBe(false);
        expect(camera.zoomTo(2, 500, 0)).toBe(false);
        expect(camera.shake(8, 500, 0)).toBe(false);
        expect(camera.stop(500, 0)).toBe(false);
        expect(camera.active).toBe(false);
    });

    it('zooms log-linearly between its end points', () =>
    {
        const camera = controlled(1);

        camera.step(0, null);
        camera.zoomTo(4, 1000, 0);

        expect(camera.step(0, null).scale).toBeCloseTo(1, 10);
        expect(camera.step(500, null).scale).toBeCloseTo(2, 10);
        expect(camera.step(1000, null).scale).toBe(4);
        expect(camera.step(5000, null).scale).toBe(4);
    });

    it('zooms at once without a duration and clamps the scale', () =>
    {
        const camera = controlled(1);

        camera.zoomTo(40, 0, 0);
        expect(camera.step(0, null).scale).toBe(16);

        camera.zoomTo(0, 0, 0);
        expect(camera.step(0, null).scale).toBe(0.5);
    });

    it('moves the centre with the easing and lands exactly on the target', () =>
    {
        const camera = controlled(1, 0, 0);

        camera.moveTo(100, -40, 1000, CinematicCameraEasing.EASE_IN, 0);

        expect(camera.step(0, null)).toMatchObject({ focusX: 0, focusY: 0 });
        expect(camera.step(500, null).focusX).toBeCloseTo(12.5, 10);
        expect(camera.step(1000, null)).toMatchObject({ focusX: 100, focusY: -40 });
    });

    it('takes at least 100 ms for a move', () =>
    {
        const camera = controlled();

        camera.moveTo(100, 0, 0, CinematicCameraEasing.LINEAR, 0);

        expect(camera.step(50, null).focusX).toBeCloseTo(50, 10);
        expect(camera.step(100, null).focusX).toBe(100);
    });

    it('follows an object with the 6 per second response and stops when it is gone', () =>
    {
        const camera = controlled();

        camera.follow(5, 100);
        camera.step(0, { x: 1000, y: 0 });

        const frame = camera.step(1000, { x: 1000, y: 0 });

        expect(frame.focusX).toBeCloseTo(1000 * (1 - Math.exp(-6)), 6);
        expect(camera.followTarget).toEqual({ objectId: 5, category: 100 });

        camera.step(1100, null);

        expect(camera.followTarget).toBeNull();
    });

    it('follows at 60 pixels a second at least', () =>
    {
        const camera = controlled();

        camera.follow(5, 100);
        camera.step(0, { x: 10, y: 0 });

        // 10 pixels away: 1 - e^-0.6 (about 0.45) is less than 60 * 0.1 / 10 = 0.6.
        expect(camera.step(100, { x: 10, y: 0 }).focusX).toBeCloseTo(6, 10);
    });

    it('a move ends a follow and a follow ends a move', () =>
    {
        const camera = controlled();

        camera.follow(5, 100);
        camera.moveTo(10, 10, 100, 1, 0);
        expect(camera.followTarget).toBeNull();

        camera.follow(5, 100);
        expect(camera.step(100, { x: 0, y: 0 })).toMatchObject({ focusX: 0, focusY: 0 });
    });

    it('sways further the closer it is zoomed, until it is set to 0 or stops', () =>
    {
        const camera = new RoomCinematicCamera();

        expect(camera.sway(1, 0)).toBe(false);

        camera.take(2, 0, 0);

        expect(camera.sway(0.5, 0)).toBe(true);

        const frame = camera.step(700, null);

        expect(frame.shakeX).toBe(Math.round(Math.sin(700 * 0.0018) * 36));
        expect(frame.shakeY).toBe(Math.round(Math.sin(700 * 0.0024) * 18));

        camera.zoomTo(4, 0, 700);

        expect(camera.step(700, null).shakeX).toBe(Math.round(Math.sin(700 * 0.0018) * 72));

        camera.sway(0, 0);

        expect(camera.step(700, null)).toMatchObject({ shakeX: 0, shakeY: 0 });

        camera.sway(1, 0);
        camera.stop(0, 700);

        expect(camera.step(700, null)).toMatchObject({ shakeX: 0, shakeY: 0 });
    });

    it('begins every sway in the middle', () =>
    {
        const camera = new RoomCinematicCamera();

        camera.take(1, 0, 0);
        camera.sway(1, 5000);

        expect(camera.step(5000, null)).toMatchObject({ shakeX: 0, shakeY: 0 });

        camera.sway(0.5, 5700);

        expect(camera.step(5700, null).shakeX).toBe(Math.round(Math.sin(700 * 0.0018) * 18));
    });

    it('shakes by the official offsets, scaled and fading out, and stops after its duration', () =>
    {
        const camera = controlled(2);

        camera.shake(10, 1000, 0);

        const frame = camera.step(250, null);
        const amount = (10 * 2 * 0.75);

        expect(frame.shakeX).toBe(Math.round(Math.sin(250 * 0.113) * amount));
        expect(frame.shakeY).toBe(Math.round(Math.sin((250 * 0.157) + 1.3) * amount));
        expect(camera.step(1000, null)).toMatchObject({ shakeX: 0, shakeY: 0 });
    });

    it('zooms back to the view it took over on stop and then releases', () =>
    {
        const camera = controlled(1, 30, 40);

        camera.zoomTo(4, 0, 0);
        camera.moveTo(130, 140, 100, 1, 0);
        camera.step(100, null);

        expect(camera.stop(1000, 100)).toBe(true);
        expect(camera.controlled).toBe(false);
        expect(camera.restoring).toBe(true);

        const half = camera.step(600, null);

        expect(half.scale).toBeCloseTo(2, 10);
        expect(half.focusX).toBeCloseTo(80, 10);
        expect(half.released).toBe(false);

        const end = camera.step(1100, null);

        expect(end).toMatchObject({ scale: 1, focusX: 30, focusY: 40, released: true });
        expect(camera.active).toBe(false);
    });

    it('releases on the next frame after a stop without a duration', () =>
    {
        const camera = controlled(1, 5, 6);

        camera.zoomTo(3, 0, 0);
        camera.stop(0, 0);

        expect(camera.step(0, null)).toMatchObject({ scale: 1, focusX: 5, focusY: 6, released: true });
    });

    it('keeps the first view when taken again, also during a zoom back', () =>
    {
        const camera = controlled(1, 0, 0);

        camera.zoomTo(2, 0, 0);
        camera.take(2, 50, 50);
        camera.stop(1000, 0);
        camera.step(500, null);
        camera.take(1.4, 10, 10);

        expect(camera.controlled).toBe(true);
        expect(camera.restoring).toBe(false);
        expect(camera.savedScale).toBe(1);
    });

    it('starts with every permission off and resets them on release', () =>
    {
        const camera = controlled();

        expect(camera.permissions).toEqual({ allowWalking: false, allowUserZoom: false, allowClickUsers: false, allowClickFurni: false });

        camera.setPermissions({ allowUserZoom: true, allowClickFurni: true });

        expect(camera.permissions).toEqual({ allowWalking: false, allowUserZoom: true, allowClickUsers: false, allowClickFurni: true });

        expect(camera.release()).toEqual({ scale: 1, focusX: 0, focusY: 0 });
        expect(camera.permissions.allowUserZoom).toBe(false);
    });

    it('a viewer zoom ends a running camera zoom', () =>
    {
        const camera = controlled(1);

        camera.zoomTo(4, 1000, 0);
        camera.userZoom(2, 7, 8);

        expect(camera.step(500, null)).toMatchObject({ scale: 2, focusX: 7, focusY: 8 });
    });
});
