import { Vector3d } from '@octane/utils';
import { Point } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { RoomGeometry } from './RoomGeometry';

// The room canvas's own camera.
const createGeometry = () => new RoomGeometry(64, new Vector3d(-135, 30, 0), new Vector3d(11, 11, 5), new Vector3d(-135, 0.5, 0));

describe('RoomGeometry', () =>
{
    it('finds where a point of the screen falls on a floor plane', () =>
    {
        const geometry = createGeometry();
        const position = geometry.getPlanePosition(new Point(10, 10), new Vector3d(0, 0, 0), new Vector3d(1, 0, 0), new Vector3d(0, 1, 0));

        expect(position).not.toBeNull();
        if(!position) return;

        expect(Number.isFinite(position.x)).toBe(true);
        expect(Number.isFinite(position.y)).toBe(true);
    });

    it('has no position on a plane seen edge-on', () =>
    {
        const geometry = createGeometry();
        const axis = geometry.directionAxis;
        const zScale = (Math.sqrt(1 / 2) / Math.sqrt(3 / 4));
        // Once the geometry scales it, this side runs along the line of sight.
        const alongSight = new Vector3d(axis.x, axis.y, (axis.z / zScale));

        expect(geometry.getPlanePosition(new Point(10, 10), new Vector3d(0, 0, 0), alongSight, new Vector3d(1, 0, 0))).toBeNull();
    });

    it('ignores displacements and location adjustments once disposed', () =>
    {
        const geometry = createGeometry();
        const updateId = geometry.updateId;

        geometry.dispose();
        geometry.setDisplacement(new Vector3d(1, 1, 0), new Vector3d(0, 0, 1));
        geometry.adjustLocation(new Vector3d(1, 1, 1), 5);

        expect(geometry.updateId).toBe(updateId);
    });
});
