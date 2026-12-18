import { describe, expect, it, vi } from 'vitest';

const dispatched = vi.hoisted(() => [] as string[]);

vi.mock('@octane/events', async importOriginal => ({
    ...(await importOriginal<typeof import('@octane/events')>()),
    GetEventDispatcher: () => ({ dispatchEvent: (event: { type: string }) => dispatched.push(event.type) })
}));

import { GetGuestRoomResultEvent } from '@octane/communication';
import { RoomDataHandler } from './RoomDataHandler';

/** The client asks about other rooms too (room links, the navigator); their rules used to land on the current session. */
const setup = () =>
{
    const events: unknown[] = [];
    const session = { roomId: 10, tradeMode: 0, groupId: 0, allowPets: false } as Record<string, unknown>;
    const listener = { getSession: () => session, invalidateRoomSessionSnapshot: vi.fn() };
    const handler = new RoomDataHandler({ addMessageEvent: (event: unknown) => events.push(event) } as never, listener as never);

    handler.setRoomId(10);
    dispatched.length = 0;

    const receive = (roomId: number, roomForward: boolean) =>
    {
        const event = events.find((candidate): candidate is GetGuestRoomResultEvent => candidate instanceof GetGuestRoomResultEvent);
        const parser = {
            roomForward,
            data: { roomId, tradeMode: 2, habboGroupId: 7, doorMode: 1, allowPets: true },
            roomItemLimit: 100,
            moderation: null,
            hotelTimeZoneId: 'UTC',
            hotelCurrentTimeMs: 0
        };

        if(!event?.callBack) throw new Error('RoomDataHandler registered no GetGuestRoomResultEvent');

        vi.spyOn(event, 'getParser').mockReturnValue(parser as never);
        event.callBack(event);
    };

    return { session, receive };
};

describe('RoomDataHandler', () =>
{
    it('ignores the data of another room', () =>
    {
        const { session, receive } = setup();

        receive(20, false);

        expect(session.tradeMode).toBe(0);
        expect(session.allowPets).toBe(false);
        expect(dispatched).toEqual([]);
    });

    it('applies the data of the current room, also when the server sends it as a forward to refresh it', () =>
    {
        const { session, receive } = setup();

        receive(10, true);

        expect(session.tradeMode).toBe(2);
        expect(session.groupId).toBe(7);
        expect(session.allowPets).toBe(true);
        expect(dispatched.length).toBe(2);
    });
});
