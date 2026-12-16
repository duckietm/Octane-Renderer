import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { connection, dispatcher } = vi.hoisted(() => ({
    connection: {
        addMessageEvent: () => undefined,
        removeMessageEvent: () => undefined,
        send: () => undefined
    },
    dispatcher: {
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => undefined
    }
}));

vi.mock('@octane/communication', async importOriginal => ({
    ...(await importOriginal<typeof import('@octane/communication')>()),
    GetCommunication: () => ({ connection })
}));

vi.mock('@octane/events', async importOriginal => ({
    ...(await importOriginal<typeof import('@octane/events')>()),
    GetEventDispatcher: () => dispatcher
}));

import { RoomSessionManager } from './RoomSessionManager';

const isReconnecting = (manager: RoomSessionManager) => (manager as unknown as { _isReconnecting: boolean })._isReconnecting;

// A room kept in storage from before a page reload raised the reconnect guard at init with no timer to lower it.
describe('RoomSessionManager stored room at init', () =>
{
    beforeEach(() =>
    {
        vi.useFakeTimers();
        sessionStorage.setItem('nitro.session.lastRoomId', '12');
    });

    afterEach(() =>
    {
        vi.useRealTimers();
        sessionStorage.clear();
    });

    it('lowers the reconnect guard on its own when the room is never restored', async () =>
    {
        const manager = new RoomSessionManager();

        await manager.init();

        expect(isReconnecting(manager)).toBe(true);

        vi.advanceTimersByTime(10000);

        expect(isReconnecting(manager)).toBe(false);

        manager.dispose();
    });
});
