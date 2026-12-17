import { GetEventDispatcher, OctaneEventType } from '@octane/events';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RoomUserData } from './RoomUserData';
import { UserDataManager } from './UserDataManager';

vi.mock('@octane/communication', () => ({
    GetCommunication: () => ({ connection: { send: vi.fn() } }),
    RequestPetInfoComposer: class
    {},
    UserCurrentBadgesComposer: class
    {}
}));

const listen = () =>
{
    const seen: number[] = [];
    const listener = () => seen.push(seen.length);

    GetEventDispatcher().addEventListener(OctaneEventType.ROOM_USER_LIST_UPDATED, listener);

    return { seen, stop: () => GetEventDispatcher().removeEventListener(OctaneEventType.ROOM_USER_LIST_UPDATED, listener) };
};

const user = (roomIndex: number) =>
{
    const data = new RoomUserData(roomIndex);

    data.type = 1;
    data.webID = roomIndex + 100;

    return data;
};

describe('UserDataManager room user list updates', () =>
{
    let stop: (() => void) | null = null;

    afterEach(() => stop?.());

    it('tells the listeners once when a known user is refreshed, and the user is in the list then', () =>
    {
        const manager = new UserDataManager();

        manager.updateUserData(user(1));

        const listening = listen();
        stop = listening.stop;
        let seenUser: boolean | null = null;

        GetEventDispatcher().addEventListener(OctaneEventType.ROOM_USER_LIST_UPDATED, () => (seenUser = manager.getRoomUserListSnapshot().some((entry) => entry.roomIndex === 1)));
        manager.updateUserData(user(1));

        expect(listening.seen).toHaveLength(1);
        expect(seenUser).toBe(true);
    });

    it('sends one update for a whole batch', () =>
    {
        const manager = new UserDataManager();
        const listening = listen();
        stop = listening.stop;

        manager.batchUpdates(() =>
        {
            manager.updateUserData(user(1));
            manager.updateUserData(user(2));
            manager.updateMotto(1, 'hi');
        });

        expect(listening.seen).toHaveLength(1);
        expect(manager.getRoomUserListSnapshot()).toHaveLength(2);
    });

    it('sends nothing for a batch that changed nothing', () =>
    {
        const manager = new UserDataManager();
        const listening = listen();
        stop = listening.stop;

        manager.batchUpdates(() => undefined);

        expect(listening.seen).toHaveLength(0);
    });
});
