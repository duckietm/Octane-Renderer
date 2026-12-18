import { RoomSessionEvent } from '@octane/events';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { dispatcher } = vi.hoisted(() =>
{
    const dispatched: { type: string; session?: { roomId: number }; openLandingView?: boolean }[] = [];

    return {
        dispatcher: {
            dispatched,
            addEventListener: () => undefined,
            removeEventListener: () => undefined,
            dispatchEvent: (event: { type: string; session?: { roomId: number }; openLandingView?: boolean }) => dispatched.push(event)
        }
    };
});

vi.mock('@octane/communication', async importOriginal => ({
    ...(await importOriginal<typeof import('@octane/communication')>()),
    GetCommunication: () => ({ connection: { send: () => undefined } })
}));

vi.mock('@octane/events', async importOriginal => ({
    ...(await importOriginal<typeof import('@octane/events')>()),
    GetEventDispatcher: () => dispatcher
}));

import { RoomSession } from './RoomSession';
import { RoomSessionManager } from './RoomSessionManager';
import { RoomSessionHandler } from './handler';

type GuardState = { _isReconnecting: boolean; _pendingDisconnect: number | null };

const ended = () => dispatcher.dispatched.filter(event => event.type === RoomSessionEvent.ENDED);

// Moving to another room while the reconnect guard was up overwrote the old session without an ENDED, and a refused
// re-entry still pending for the old room later ended the room the user had moved to.
describe('RoomSessionManager moving to another room during the reconnect guard', () =>
{
    beforeEach(() =>
    {
        vi.useFakeTimers();
        vi.spyOn(RoomSession.prototype, 'start').mockReturnValue(true);
    });

    afterEach(() =>
    {
        dispatcher.dispatched.length = 0;
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('ends the old room and keeps the new one when the guard runs out', () =>
    {
        const manager = new RoomSessionManager();
        const state = manager as unknown as GuardState;

        manager.createSession(1);
        state._isReconnecting = true;
        manager.sessionUpdate(1, RoomSessionHandler.RS_REFUSED);
        expect(state._pendingDisconnect).toBe(1);

        manager.createSession(2);

        expect(ended().map(event => event.session?.roomId)).toEqual([ 1 ]);
        expect(ended()[0].openLandingView).toBe(false);
        expect(state._pendingDisconnect).toBeNull();

        vi.advanceTimersByTime(10000);
        (manager as unknown as { endReconnectGuard: () => void }).endReconnectGuard();

        expect(manager.getSession(2)?.roomId).toBe(2);
        expect(ended()).toHaveLength(1);
    });

    it('does not end a room the guard was not holding back', () =>
    {
        const manager = new RoomSessionManager();
        const state = manager as unknown as GuardState;

        manager.createSession(2);
        state._isReconnecting = true;
        state._pendingDisconnect = 1;

        (manager as unknown as { endReconnectGuard: () => void }).endReconnectGuard();

        expect(manager.getSession(2)?.roomId).toBe(2);
        expect(ended()).toHaveLength(0);
    });

    it('still re-enters the same room quietly', () =>
    {
        const manager = new RoomSessionManager();
        const state = manager as unknown as GuardState;

        manager.createSession(1);
        state._isReconnecting = true;
        manager.createSession(1);

        expect(ended()).toHaveLength(0);
    });
});
