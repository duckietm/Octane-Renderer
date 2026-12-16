import { IVector3D } from '@octane/api';
import { Vector3d } from '@octane/utils';
import { describe, expect, it } from 'vitest';
import { RoomObjectUpdateMessage } from '../../../messages';
import { FurnitureLogic } from './FurnitureLogic';

describe('FurnitureLogic rotation bounce', () =>
{
    it('replays only the turn halfway through the bounce, not the tile the furni was turned on', () =>
    {
        const logic = new FurnitureLogic();
        const location = new Vector3d(5, 5, 0);
        const direction = new Vector3d(0);
        const object = {
            getLocation: () => location,
            setLocation: (vector: IVector3D) => vector && location.assign(vector),
            getDirection: () => direction,
            setDirection: (vector: IVector3D) => vector && direction.assign(vector),
            model: { getValue: (): unknown => undefined, setValue: (): void => undefined }
        };

        Object.defineProperty(logic, 'object', { get: () => object });

        const internals = logic as unknown as { _bouncingStep: number; _storedRotateMessage: RoomObjectUpdateMessage; getLocationOffset: () => IVector3D };
        const steps = (FurnitureLogic as unknown as { BOUNCING_STEPS: number }).BOUNCING_STEPS;

        // Turned on tile (3, 3), then moved to (5, 5) during the first half of the bounce.
        internals._storedRotateMessage = new RoomObjectUpdateMessage(new Vector3d(3, 3, 0), new Vector3d(90));
        internals._bouncingStep = steps;
        internals.getLocationOffset();

        expect([ location.x, location.y ]).toEqual([ 5, 5 ]);
        expect(direction.x).toBe(90);
        expect(internals._storedRotateMessage).toBeNull();
    });
});
