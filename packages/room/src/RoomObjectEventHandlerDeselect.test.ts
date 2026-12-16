import { RoomObjectCategory } from '@octane/api';
import { describe, expect, it, vi } from 'vitest';
import { RoomObjectEventHandler } from './RoomObjectEventHandler';

vi.mock('./GetRoomEngine', () => ({
    GetRoomEngine: () => null
}));

describe('RoomObjectEventHandler deselect', () =>
{
    it('forgets the selected furni even when it is no longer in the room', () =>
    {
        const handler = Object.create(RoomObjectEventHandler.prototype) as RoomObjectEventHandler;
        const state = handler as unknown as { _roomEngine: unknown; _selectedObjectId: number; _selectedObjectCategory: number };

        state._roomEngine = { getRoomObject: () => null };
        state._selectedObjectId = 12;
        state._selectedObjectCategory = RoomObjectCategory.FLOOR;

        (handler as unknown as { deselectObject: (roomId: number) => void }).deselectObject(1);

        expect(state._selectedObjectId).toBe(-1);
        expect(state._selectedObjectCategory).toBe(RoomObjectCategory.MINIMUM);
    });
});
