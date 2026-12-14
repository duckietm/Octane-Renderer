import { FlatAccessDeniedMessageEvent, RoomDoorbellAcceptedEvent } from '@octane/communication';
import { GetEventDispatcher, RoomSessionDoorbellEvent } from '@octane/events';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RoomSessionHandler } from './RoomSessionHandler';

const CURRENT_ROOM = 5;

const fixture = () =>
{
    const listener = { getSession: vi.fn(() => ({ roomId: CURRENT_ROOM })), sessionUpdate: vi.fn() };
    const handler = Object.create(RoomSessionHandler.prototype) as RoomSessionHandler;

    Object.assign(handler, { _listener: listener, _roomId: CURRENT_ROOM, _connection: { send: vi.fn() } });

    const receive = <T extends object>(type: { prototype: T }, method: string, parser: { flatId: number; userName: string }) =>
    {
        const event = Object.create(type.prototype) as T;

        Object.assign(event, { getParser: () => parser });

        (handler as unknown as Record<string, (event: T) => void>)[method](event);
    };

    return { listener, receive };
};

const doorbellEvents = () =>
{
    const types: string[] = [];

    GetEventDispatcher().addEventListener(RoomSessionDoorbellEvent.RSDE_ACCEPTED, event => types.push(event.type));
    GetEventDispatcher().addEventListener(RoomSessionDoorbellEvent.RSDE_REJECTED, event => types.push(event.type));

    return types;
};

afterEach(() => GetEventDispatcher().removeAllListeners());

// The session manager answers any room id with the current session, so a packet for another flat reached this room.
describe('RoomSessionHandler packets for another flat', () =>
{
    it('does not end the current room on a late denial for another flat', () =>
    {
        const { listener, receive } = fixture();

        receive(FlatAccessDeniedMessageEvent, 'onRoomDoorbellRejectedEvent', { flatId: 9, userName: '' });

        expect(listener.sessionUpdate).not.toHaveBeenCalled();
    });

    it('still ends the room the denial names, or the current one when it names none', () =>
    {
        const { listener, receive } = fixture();

        receive(FlatAccessDeniedMessageEvent, 'onRoomDoorbellRejectedEvent', { flatId: CURRENT_ROOM, userName: '' });
        receive(FlatAccessDeniedMessageEvent, 'onRoomDoorbellRejectedEvent', { flatId: 0, userName: '' });

        expect(listener.sessionUpdate).toHaveBeenCalledTimes(2);
        expect(listener.sessionUpdate).toHaveBeenCalledWith(CURRENT_ROOM, RoomSessionHandler.RS_DISCONNECTED);
    });

    it('does not show a doorbell answer of another flat in the current room', () =>
    {
        const { receive } = fixture();
        const events = doorbellEvents();

        receive(RoomDoorbellAcceptedEvent, 'onRoomDoorbellAcceptedEvent', { flatId: 9, userName: 'visitor' });
        receive(FlatAccessDeniedMessageEvent, 'onRoomDoorbellRejectedEvent', { flatId: 9, userName: 'visitor' });

        expect(events).toEqual([]);

        receive(RoomDoorbellAcceptedEvent, 'onRoomDoorbellAcceptedEvent', { flatId: CURRENT_ROOM, userName: 'visitor' });

        expect(events).toEqual([ RoomSessionDoorbellEvent.RSDE_ACCEPTED ]);
    });
});
