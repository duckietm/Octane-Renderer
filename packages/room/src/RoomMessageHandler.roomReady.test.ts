import { RoomReadyMessageEvent } from '@octane/communication';
import { describe, expect, it, vi } from 'vitest';
import './RoomEngine';
import { RoomMessageHandler } from './RoomMessageHandler';

vi.mock('./GetRoomMessageHandler', () => ({ GetRoomMessageHandler: () => ({}) }));
vi.mock('./GetRoomEngine', () => ({ GetRoomEngine: () => null }));

const ready = (roomId: number, instance: unknown) =>
{
    const engine = { destroyRoom: vi.fn(), getRoomInstance: vi.fn(() => instance), setRoomInstanceModelName: vi.fn() };
    const handler = Object.create(RoomMessageHandler.prototype) as RoomMessageHandler;

    Object.assign(handler, {
        _roomEngine: engine,
        _currentRoomId: 5,
        _initialConnection: false,
        _pendingWiredEffects: new Map(),
        _activeWiredUserMovements: new Map(),
        _activeRoomUserWalks: new Map(),
        _jumpingUnitIds: new Set<number>(),
        _walkingUnitIds: new Set<number>(),
        _roomUnitIndexByIdentity: new Map(),
        _activeConfInvisHiddenItemIds: new Set<number>(),
        _activeAreaHideControllers: new Map(),
        clearConfInvisReapplyTimeouts: vi.fn(),
        clearDelayedFloorRemovals: vi.fn(),
        clearAreaHideReapplyTimeouts: vi.fn()
    });

    const send = vi.fn();
    const event = Object.create(RoomReadyMessageEvent.prototype);

    Object.assign(event, { getParser: () => ({ roomId, name: 'model_a' }), connection: { send } });

    (handler as unknown as { onRoomReadyMessageEvent: (event: unknown) => void }).onRoomReadyMessageEvent(event);

    return { engine, send };
};

describe('RoomMessageHandler room ready', () =>
{
    it('takes down a room that is entered again, so the server can send it whole', () =>
    {
        const { engine, send } = ready(5, {});

        // Players and furni that left while the connection was gone stayed as ghosts in the old room.
        expect(engine.destroyRoom).toHaveBeenCalledWith(5);
        expect(send).toHaveBeenCalledOnce();
    });

    it('keeps the first entry of a room as it was', () =>
    {
        const { engine } = ready(5, null);

        expect(engine.destroyRoom).not.toHaveBeenCalled();
    });
});
