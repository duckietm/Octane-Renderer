import { describe, expect, it, vi } from 'vitest';
import { RoomUserData } from './RoomUserData';
import { UserDataManager } from './UserDataManager';

vi.mock('@octane/communication', () => ({
    GetCommunication: () => ({ connection: { send: vi.fn() } }),
    RequestPetInfoComposer: class
    {},
    UserCurrentBadgesComposer: class
    {}
}));

describe('UserDataManager favourite group', () =>
{
    it('stores the group with its status and hands out a new room user list', () =>
    {
        const manager = new UserDataManager();
        const user = new RoomUserData(7);

        user.type = 1;
        manager.updateUserData(user);

        const before = manager.getRoomUserListSnapshot();

        manager.updateFavoriteGroup(7, 12, 'Builders', 2);

        const after = manager.getRoomUserListSnapshot();

        expect(after).not.toBe(before);
        expect(after[0]).toMatchObject({ groupId: 12, groupName: 'Builders', groupStatus: 2 });
    });

    it('ignores a room index nobody has', () =>
    {
        const manager = new UserDataManager();
        const before = manager.getRoomUserListSnapshot();

        manager.updateFavoriteGroup(99, 12, 'Builders', 2);

        expect(manager.getRoomUserListSnapshot()).toBe(before);
    });
});
