import { IOctaneEvent } from '@octane/api';
import { RoomEngineEvent } from '@octane/events';
import { RoomId } from '@octane/utils';

/** Whether a room engine event comes from a room previewer (shop, inventory, avatar editor) rather than the room the player is in. */
export const isPreviewRoomEvent = (event: IOctaneEvent): boolean =>
    (event instanceof RoomEngineEvent) && RoomId.isRoomPreviewerId(event.roomId);
