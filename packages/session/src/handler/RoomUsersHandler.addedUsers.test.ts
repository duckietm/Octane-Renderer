import { RoomObjectType } from '@octane/api';
import { RoomUnitEvent } from '@octane/communication';
import { GetEventDispatcher, RoomSessionUserDataUpdateEvent } from '@octane/events';
import { afterEach, describe, expect, it } from 'vitest';
import { UserDataManager } from '../UserDataManager';
import { RoomUsersHandler } from './RoomUsersHandler';

const unit = (roomIndex: number, webID: number, userType: number) => ({ roomIndex, webID, userType, name: `unit ${ roomIndex }` });

const fixture = () =>
{
    const userDataManager = new UserDataManager();
    const session = { userDataManager };
    const handler = Object.create(RoomUsersHandler.prototype) as RoomUsersHandler;

    Object.assign(handler, { _listener: { getSession: () => session }, _roomId: 5 });

    const receiveUnits = (units: ReturnType<typeof unit>[]) =>
    {
        let added: number[] = [];
        const listener = (event: RoomSessionUserDataUpdateEvent) => (added = event.addedUsers.map(user => user.roomIndex));
        const event = Object.create(RoomUnitEvent.prototype) as RoomUnitEvent;

        Object.assign(event, { getParser: () => ({ users: units }) });

        GetEventDispatcher().addEventListener(RoomSessionUserDataUpdateEvent.USER_DATA_UPDATED, listener);
        (handler as unknown as { onRoomUnitEvent: (event: RoomUnitEvent) => void }).onRoomUnitEvent(event);
        GetEventDispatcher().removeEventListener(RoomSessionUserDataUpdateEvent.USER_DATA_UPDATED, listener);

        return added;
    };

    return { receiveUnits };
};

afterEach(() => GetEventDispatcher().removeAllListeners());

// The "added" list was built by looking a room index up as a user id.
describe('RoomUsersHandler added users', () =>
{
    it('does not report a unit already in the room as added again', () =>
    {
        const { receiveUnits } = fixture();

        expect(receiveUnits([ unit(3, 40, RoomObjectType.USER), unit(4, 41, RoomObjectType.PET) ])).toEqual([ 3, 4 ]);
        expect(receiveUnits([ unit(3, 40, RoomObjectType.USER), unit(4, 41, RoomObjectType.PET) ])).toEqual([]);
    });

    it('reports a new unit whose room index equals the id of a user already in the room', () =>
    {
        const { receiveUnits } = fixture();

        receiveUnits([ unit(3, 9, RoomObjectType.USER) ]);

        expect(receiveUnits([ unit(9, 50, RoomObjectType.USER) ])).toEqual([ 9 ]);
    });
});
