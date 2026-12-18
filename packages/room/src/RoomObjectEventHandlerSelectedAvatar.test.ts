import { describe, expect, it, vi } from 'vitest';
import { RoomObjectEventHandler } from './RoomObjectEventHandler';

vi.mock('./GetRoomEngine', () => ({
    GetRoomEngine: () => null
}));

const handlerWithSelected = (avatarId: number) =>
{
    const handler = Object.create(RoomObjectEventHandler.prototype) as RoomObjectEventHandler;

    Object.assign(handler, {
        _roomEngine: {
            getRoomObject: (): null => null,
            getRoomObjectSelectionArrow: (): null => null,
            isPlayingGame: () => false
        },
        _selectedAvatarId: avatarId,
        _walkDebounceTimer: null,
        _pendingAvatarLookTimeout: null
    });

    return handler;
};

// The client fills ":command x" from the selected avatar: the id of a user who left, or of a user in the room before,
// was still handed out.
describe('the selected avatar', () =>
{
    it('is forgotten when it is cleared after the avatar left', () =>
    {
        const handler = handlerWithSelected(4);

        handler.clearSelectedAvatar(1);

        expect(handler.selectedAvatarId).toBe(-1);
    });

    it('is forgotten when its room goes away', () =>
    {
        const handler = handlerWithSelected(4);

        handler.cancelPendingSends();

        expect(handler.selectedAvatarId).toBe(-1);
    });
});
