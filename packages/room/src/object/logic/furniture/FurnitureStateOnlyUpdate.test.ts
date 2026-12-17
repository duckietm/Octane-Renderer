import { describe, expect, it } from 'vitest';
import { ObjectDataUpdateMessage } from '../../../messages';
import { RoomObject } from '../../RoomObject';
import { FurnitureAreaHideLogic } from './FurnitureAreaHideLogic';
import { FurnitureMannequinLogic } from './FurnitureMannequinLogic';
import { FurniturePresentLogic } from './FurniturePresentLogic';
import { FurnitureRoomBackgroundColorLogic } from './FurnitureRoomBackgroundColorLogic';

// A state change without stuff data (the room previewer moving its furni, a roller tick) carries a null data object.
// These logics wrote that data into the model unguarded and threw on it, so the state was never shown.
describe('furniture logics on a state-only data update', () =>
{
    const logics = [
        [ 'area hide', () => new FurnitureAreaHideLogic() ],
        [ 'mannequin', () => new FurnitureMannequinLogic() ],
        [ 'present', () => new FurniturePresentLogic() ],
        [ 'background toner', () => new FurnitureRoomBackgroundColorLogic() ]
    ] as const;

    for(const [ name, create ] of logics)
    {
        it(`takes the state of a ${ name } without stuff data`, () =>
        {
            const object = new RoomObject(1, 1, 'furni');

            object.setLogic(create());

            expect(() => object.processUpdateMessage(new ObjectDataUpdateMessage(1, null))).not.toThrow();
            expect(object.getState(0)).toBe(1);
        });
    }
});
