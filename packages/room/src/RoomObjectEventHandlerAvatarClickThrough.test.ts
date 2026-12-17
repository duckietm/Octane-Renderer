import { MouseEventType, RoomObjectCategory, RoomObjectOperationType, RoomObjectUserType } from '@octane/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomObjectEventHandler } from './RoomObjectEventHandler';

vi.mock('./GetRoomEngine', () => ({
    GetRoomEngine: () => null
}));

interface EngineOptions {
    avatarClickThrough?: boolean;
    playingGame?: boolean;
    operation?: string;
}

const mouseEvent = vi.fn();

const createHandler = (options: EngineOptions) =>
{
    const handler = Object.create(RoomObjectEventHandler.prototype) as RoomObjectEventHandler;

    Object.assign(handler, {
        _eventIds: new Map(),
        _roomEngine: {
            avatarClickThrough: !!options.avatarClickThrough,
            activeRoomId: 1,
            isPlayingGame: () => !!options.playingGame,
            getSelectedRoomObjectData: () => (options.operation ? { operation: options.operation } : null),
            getRoomObjectCategoryForType: (type: string) => (type === 'chair' ? RoomObjectCategory.FLOOR : RoomObjectCategory.UNIT)
        }
    });

    return handler;
};

const send = (handler: RoomObjectEventHandler, objectType: string, extra: Record<string, unknown> = {}) =>
    handler.processRoomCanvasMouseEvent(
        { type: MouseEventType.MOUSE_CLICK, eventId: 'e1', altKey: false, ctrlKey: false, shiftKey: false, ...extra } as never,
        { id: 7, type: objectType, mouseHandler: { mouseEvent } } as never,
        {} as never);

describe('RoomObjectEventHandler click through avatars', () =>
{
    beforeEach(() => mouseEvent.mockClear());

    it('hands a click on a player to the avatar while the setting is off', () =>
    {
        send(createHandler({}), RoomObjectUserType.USER);

        expect(mouseEvent).toHaveBeenCalledTimes(1);
    });

    it('keeps a plain click and double click from the avatar and leaves them for what is under it', () =>
    {
        const handler = createHandler({ avatarClickThrough: true });

        send(handler, RoomObjectUserType.USER);
        send(handler, RoomObjectUserType.USER, { type: MouseEventType.DOUBLE_CLICK, eventId: 'e2' });

        expect(mouseEvent).not.toHaveBeenCalled();

        // The avatar did not use the click up: the furni under it still gets the same one.
        send(handler, 'chair');

        expect(mouseEvent).toHaveBeenCalledTimes(1);
    });

    it.each(['altKey', 'ctrlKey', 'shiftKey'])('still clicks the avatar with %s held', (key) =>
    {
        send(createHandler({ avatarClickThrough: true }), RoomObjectUserType.USER, { [key]: true });

        expect(mouseEvent).toHaveBeenCalledTimes(1);
    });

    it.each([RoomObjectUserType.PET, RoomObjectUserType.BOT, RoomObjectUserType.RENTABLE_BOT])('still clicks a %s', (type) =>
    {
        send(createHandler({ avatarClickThrough: true }), type);

        expect(mouseEvent).toHaveBeenCalledTimes(1);
    });

    it('still hands the avatar its other mouse events, so hovering works', () =>
    {
        send(createHandler({ avatarClickThrough: true }), RoomObjectUserType.USER, { type: MouseEventType.ROLL_OVER });

        expect(mouseEvent).toHaveBeenCalledTimes(1);
    });

    it('still clicks the avatar during a game and while a furni is being placed', () =>
    {
        send(createHandler({ avatarClickThrough: true, playingGame: true }), RoomObjectUserType.USER);
        send(createHandler({ avatarClickThrough: true, operation: RoomObjectOperationType.OBJECT_PLACE }), RoomObjectUserType.USER);

        expect(mouseEvent).toHaveBeenCalledTimes(2);
    });
});
