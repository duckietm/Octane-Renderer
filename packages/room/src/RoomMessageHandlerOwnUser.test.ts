import { RoomObjectType } from '@octane/api';
import { RoomUnitEvent } from '@octane/communication';
import { describe, expect, it, vi } from 'vitest';
import './RoomEngine';
import { RoomMessageHandler } from './RoomMessageHandler';

vi.mock('./GetRoomMessageHandler', () => ({ GetRoomMessageHandler: () => ({}) }));
vi.mock('./GetRoomEngine', () => ({ GetRoomEngine: () => null }));
vi.mock('@octane/session', async importOriginal => ({
    ...(await importOriginal<object>()),
    GetSessionDataManager: () => ({ isUserIgnored: () => false, isBlocked: () => false })
}));

const OWN_USER_ID = 7;

const unit = (roomIndex: number, userType: number) => ({ roomIndex, userType, webID: OWN_USER_ID, x: 0, y: 0, z: 0, dir: 2, figure: '', sex: 'M', subType: '', isRiding: false, petPosture: '' });

const receiveUnits = (units: ReturnType<typeof unit>[]) =>
{
    const engine = {
        addRoomObjectUser: vi.fn(),
        setRoomSessionOwnUser: vi.fn(),
        updateRoomObjectUserOwn: vi.fn(),
        updateRoomObjectUserFigure: vi.fn(),
        updateRoomObjectUserAction: vi.fn(),
        updateRoomObjectUserPosture: vi.fn(),
        getPetTypeId: () => 0
    };
    const handler = Object.create(RoomMessageHandler.prototype) as RoomMessageHandler;

    Object.assign(handler, {
        _roomEngine: engine,
        _currentRoomId: 5,
        _ownUserId: OWN_USER_ID,
        _ownRoomIndex: -1,
        _activeRoomUserWalks: new Map(),
        _jumpingUnitIds: new Set<number>(),
        _walkingUnitIds: new Set<number>(),
        _roomUnitIndexByIdentity: new Map(),
        updateGuideMarker: vi.fn()
    });

    const event = Object.create(RoomUnitEvent.prototype) as RoomUnitEvent;

    Object.assign(event, { getParser: () => ({ users: units }) });
    Object.defineProperty(event, 'connection', { value: {} });

    (handler as unknown as { onRoomUnitEvent: (event: RoomUnitEvent) => void }).onRoomUnitEvent(event);

    return engine;
};

// Pets and rentable bots carry their own id as webID, in the same number space as user ids.
describe('RoomMessageHandler own user', () =>
{
    it('does not take a pet with the own user id for the own avatar', () =>
    {
        const engine = receiveUnits([ unit(3, RoomObjectType.USER), unit(4, RoomObjectType.PET) ]);

        expect(engine.setRoomSessionOwnUser).toHaveBeenCalledTimes(1);
        expect(engine.setRoomSessionOwnUser).toHaveBeenCalledWith(5, 3);
        expect(engine.updateRoomObjectUserOwn).toHaveBeenCalledWith(5, 3);
    });

    it('does not take a rentable bot with the own user id for the own avatar', () =>
    {
        const engine = receiveUnits([ unit(4, RoomObjectType.RENTABLE_BOT) ]);

        expect(engine.setRoomSessionOwnUser).not.toHaveBeenCalled();
    });
});
