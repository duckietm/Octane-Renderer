import { RoomObjectCategory } from '@octane/api';
import { ConfInvisStateMessageEvent, FurnitureFloorEvent, FurnitureWallEvent, GetRoomEntryDataMessageComposer, RoomUnitEvent } from '@octane/communication';
import { OctaneEventType, SocketReauthenticatedEvent } from '@octane/events';
import { describe, expect, it, vi } from 'vitest';
import { ObjectFurnitureTransparencyUpdateMessage } from './messages';
import './RoomEngine';
import { RoomMessageHandler } from './RoomMessageHandler';

const removeUserData = vi.fn();

vi.mock('./GetRoomMessageHandler', () => ({ GetRoomMessageHandler: () => ({}) }));
vi.mock('./GetRoomEngine', () => ({ GetRoomEngine: () => null }));
vi.mock('@octane/session', async importOriginal => ({
    ...(await importOriginal<object>()),
    GetRoomSessionManager: () => ({ getSession: () => ({ ownRoomIndex: 3, userDataManager: { removeUserData } }) }),
    GetSessionDataManager: () => ({ isUserIgnored: () => false, isBlocked: () => false, getFloorItemDataByName: () => null })
}));

const { FLOOR, WALL, UNIT } = RoomObjectCategory;

type Handlers = Record<string, (event: unknown) => void>;

const fixture = () =>
{
    const present: Record<number, Set<number>> = {
        [FLOOR]: new Set([ 11, 12, -5 ]),
        [WALL]: new Set([ 21, 22 ]),
        [UNIT]: new Set([ 1, 2, 3 ])
    };
    const processUpdateMessage = vi.fn();
    const engine = {
        getRoomInstance: vi.fn(() => ({})),
        getRoomObjects: (_roomId: number, category: number) => [ ...(present[category] ?? []) ].map(id => ({ id, model: { getValue: () => null, setValue: vi.fn() } })),
        getRoomObject: (_roomId: number, id: number, category: number) => present[category]?.has(id) ? { processUpdateMessage } : null,
        getLegacyWallGeometry: () => ({ getLocation: () => null, getDirection: () => 0 }),
        updateRoomObjectFloor: vi.fn((_roomId: number, id: number) => present[FLOOR].has(id)),
        updateRoomObjectFloorHeight: vi.fn(),
        updateRoomObjectFloorExpiration: vi.fn(),
        updateRoomObjectWall: vi.fn((_roomId: number, id: number) => present[WALL].has(id)),
        updateRoomObjectWallExpiration: vi.fn(),
        addFurnitureFloor: vi.fn(),
        addFurnitureWall: vi.fn(),
        removeRoomObjectFloor: vi.fn((_roomId: number, id: number) => present[FLOOR].delete(id)),
        removeRoomObjectWall: vi.fn((_roomId: number, id: number) => present[WALL].delete(id)),
        removeRoomObjectUser: vi.fn((_roomId: number, id: number) => present[UNIT].delete(id)),
        refreshTileObjectMap: vi.fn(),
        updateAreaHide: vi.fn(),
        addRoomObjectUser: vi.fn(),
        updateRoomObjectUserFigure: vi.fn(),
        updateRoomObjectUserAction: vi.fn(),
        setRoomSessionOwnUser: vi.fn(),
        updateRoomObjectUserOwn: vi.fn()
    };
    const send = vi.fn();
    const handler = new RoomMessageHandler();
    const internals = handler as unknown as Handlers;

    Object.assign(handler, {
        _connection: { send },
        _roomEngine: engine,
        _currentRoomId: 5,
        _ownUserId: 103,
        scheduleAreaHideReapply: vi.fn(),
        scheduleConfInvisReapply: vi.fn(),
        updateGuideMarker: vi.fn()
    });

    const receive = (name: string, type: { prototype: object }, parser: object) =>
    {
        const event = Object.create(type.prototype);

        Object.assign(event, { getParser: () => parser });
        Object.defineProperty(event, 'connection', { value: {} });
        internals[name].call(handler, event);
    };

    removeUserData.mockClear();

    return {
        engine,
        handler,
        processUpdateMessage,
        send,
        reauthenticate: (resumed: boolean, roomId: number) => internals.onSocketReauthenticated(new SocketReauthenticatedEvent(OctaneEventType.SOCKET_REAUTHENTICATED, resumed, roomId)),
        units: (...ids: number[]) => receive('onRoomUnitEvent', RoomUnitEvent, { users: ids.map(id => ({ roomIndex: id, webID: 100 + id, userType: 1, figure: '', sex: 'M' })) }),
        wall: (...ids: number[]) => receive('onFurnitureWallEvent', FurnitureWallEvent, { items: ids.map(itemId => ({ itemId, state: 0, stuffData: '' })) }),
        floor: (...ids: number[]) => receive('onFurnitureFloorEvent', FurnitureFloorEvent, { items: ids.map(itemId => ({ itemId, x: 4, y: 6, z: 0, direction: 90, data: { state: 2 } })) }),
        end: () => receive('onConfInvisStateMessageEvent', ConfInvisStateMessageEvent, { stateData: { roomId: 5, active: false, hiddenItemIds: [] } })
    };
};

describe('RoomMessageHandler after a reconnect that kept the room open', () =>
{
    it('asks for the room again, only when the server still holds the player in it', () =>
    {
        const { reauthenticate, send } = fixture();

        reauthenticate(false, 5);
        reauthenticate(true, 6);
        expect(send).not.toHaveBeenCalled();

        reauthenticate(true, 5);
        expect(send).toHaveBeenCalledOnce();
        expect(send.mock.calls[0][0]).toBeInstanceOf(GetRoomEntryDataMessageComposer);
    });

    it('moves what stayed, adds what is new and takes away what left', () =>
    {
        const { engine, reauthenticate, units, wall, floor, end } = fixture();

        reauthenticate(true, 5);
        units(1);
        wall(21, 23);
        floor(11);
        floor(13);

        expect(engine.updateRoomObjectFloor).toHaveBeenCalledWith(5, 11, expect.objectContaining({ x: 4, y: 6 }), expect.anything(), 2, { state: 2 }, undefined);
        expect(engine.addFurnitureFloor.mock.calls.map(call => call[1])).toEqual([ 13 ]);
        expect(engine.addFurnitureWall.mock.calls.map(call => call[1])).toEqual([ 23 ]);
        expect(engine.removeRoomObjectFloor).not.toHaveBeenCalled();

        end();

        expect(engine.removeRoomObjectFloor.mock.calls.map(call => call[1])).toEqual([ 12 ]);
        expect(engine.removeRoomObjectWall.mock.calls.map(call => call[1])).toEqual([ 22 ]);
        expect(engine.removeRoomObjectUser.mock.calls.map(call => call[1])).toEqual([ 2 ]);
        expect(removeUserData.mock.calls).toEqual([ [ 2 ] ]);
    });

    it('leaves the camera alone and shows every avatar in full before the wired effects arrive', () =>
    {
        const { engine, processUpdateMessage, reauthenticate, units, wall, end } = fixture();

        reauthenticate(true, 5);
        units(1, 2, 3);
        wall();
        end();

        expect(engine.setRoomSessionOwnUser).not.toHaveBeenCalled();

        const transparencies = processUpdateMessage.mock.calls.map(call => call[0]).filter(message => message instanceof ObjectFurnitureTransparencyUpdateMessage);

        expect(transparencies).toHaveLength(3);
        expect(transparencies.every(message => message.transparency === 0)).toBe(true);
    });

    it('takes nothing away without an answer, or in another room', () =>
    {
        const { engine, handler, reauthenticate, wall, end } = fixture();

        reauthenticate(true, 5);
        end();
        expect(engine.removeRoomObjectFloor).not.toHaveBeenCalled();

        handler.clearRoomId();
        Object.assign(handler, { _currentRoomId: 5 });
        wall(21);
        end();
        expect(engine.removeRoomObjectFloor).not.toHaveBeenCalled();
    });
});
