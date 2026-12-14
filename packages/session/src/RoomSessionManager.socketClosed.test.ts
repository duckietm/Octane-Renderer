import { OctaneEventType, RoomSessionEvent } from '@octane/events';
import { afterEach, describe, expect, it, vi } from 'vitest';

const { connection, dispatcher } = vi.hoisted(() =>
{
    const listeners = new Map<string, ((event: unknown) => void)[]>();
    const dispatched: { type: string; openLandingView?: boolean }[] = [];

    return {
        connection: {
            addMessageEvent: () => undefined,
            removeMessageEvent: () => undefined,
            send: () => undefined
        },
        dispatcher: {
            listeners,
            dispatched,
            addEventListener: (type: string, callback: (event: unknown) => void) => listeners.set(type, [ ...(listeners.get(type) ?? []), callback ]),
            removeEventListener: () => undefined,
            dispatchEvent: (event: { type: string; openLandingView?: boolean }) => dispatched.push(event)
        }
    };
});

vi.mock('@octane/communication', async importOriginal => ({
    ...(await importOriginal<typeof import('@octane/communication')>()),
    GetCommunication: () => ({ connection })
}));

vi.mock('@octane/events', async importOriginal => ({
    ...(await importOriginal<typeof import('@octane/events')>()),
    GetEventDispatcher: () => dispatcher
}));

import { RoomSessionManager } from './RoomSessionManager';

afterEach(() =>
{
    dispatcher.listeners.clear();
    dispatcher.dispatched.length = 0;
});

// A final socket close cleared the reconnect state but kept the room session, so the room stayed alive and frozen.
describe('RoomSessionManager final socket close', () =>
{
    it('ends the room session and opens the landing view', async () =>
    {
        const manager = new RoomSessionManager();

        await manager.init();
        manager.createSession(12);
        dispatcher.dispatched.length = 0;

        for(const callback of dispatcher.listeners.get(OctaneEventType.SOCKET_CLOSED) ?? []) callback({ type: OctaneEventType.SOCKET_CLOSED });

        expect(manager.getSession(12)).toBeNull();
        expect(dispatcher.dispatched).toContainEqual(expect.objectContaining({ type: RoomSessionEvent.ENDED, openLandingView: true }));

        manager.dispose();
    });

    it('does nothing more when no room is open', async () =>
    {
        const manager = new RoomSessionManager();

        await manager.init();

        for(const callback of dispatcher.listeners.get(OctaneEventType.SOCKET_CLOSED) ?? []) callback({ type: OctaneEventType.SOCKET_CLOSED });

        expect(dispatcher.dispatched.filter(event => event.type === RoomSessionEvent.ENDED)).toEqual([]);

        manager.dispose();
    });
});
