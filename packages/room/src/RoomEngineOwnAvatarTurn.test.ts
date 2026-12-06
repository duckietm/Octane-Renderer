import { MouseEventType, RoomObjectCategory, RoomObjectOperationType, RoomObjectVariable } from '@octane/api';
import { Vector3d } from '@octane/utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sent: unknown[] = [];

vi.mock('./GetRoomMessageHandler', () => ({ GetRoomMessageHandler: () => ({}) }));
vi.mock('./GetRoomEngine', () => ({ GetRoomEngine: () => null }));
vi.mock('@octane/communication', async (original) => ({
    ...(await original<object>()),
    GetCommunication: () => ({ connection: { send: (composer: unknown) => sent.push(composer) } })
}));

import { RoomEngine } from './RoomEngine';

const ROOM_ID = 3;
const OWN = 7;
const DOWN = MouseEventType.MOUSE_DOWN;
const MOVE = MouseEventType.MOUSE_MOVE;
const UP = MouseEventType.MOUSE_UP;
const CLICK = MouseEventType.MOUSE_CLICK;

const avatar = (id: number, posture = 'std') =>
{
    const values = new Map<string, unknown>([[ RoomObjectVariable.FIGURE_POSTURE, posture ], [ RoomObjectVariable.HEAD_DIRECTION, 90 ]]);
    let direction = new Vector3d(90);

    return {
        id,
        type: 'user',
        model: { getValue: (key: string) => values.get(key), setValue: (key: string, value: unknown) => values.set(key, value) },
        getDirection: () => direction,
        setDirection: (value: Vector3d) =>
        {
            direction = value;
        },
        getLocation: () => new Vector3d(5, 5, 0),
        head: () => values.get(RoomObjectVariable.HEAD_DIRECTION)
    };
};

const fixture = (options: { hit?: ReturnType<typeof avatar>; operation?: string; spectator?: boolean } = {}) =>
{
    const own = avatar(OWN);
    const hit = (options.hit === undefined) ? own : options.hit;
    const canvas = { getRoomObjectsAt: () => (hit ? [ hit ] : []) };
    const engine = Object.create(RoomEngine.prototype);

    Object.assign(engine, {
        _activeRoomId: ROOM_ID,
        _ownAvatarTurn: null,
        _ownAvatarTurned: false,
        _roomSessionManager: { getSession: () => ({ ownRoomIndex: OWN, isSpectator: !!options.spectator }) },
        getSelectedRoomObjectData: () => (options.operation ? { operation: options.operation } : null),
        getRoomObjectCategoryForType: () => RoomObjectCategory.UNIT,
        getRoomObjectUser: (roomId: number, id: number) => ((id === OWN) ? own : null)
    });

    const event = (type: string, x: number, y: number, buttonDown = true, modifiers: { shift?: boolean } = {}) =>
        engine.handleOwnAvatarTurn(canvas, x, y, type, false, false, !!modifiers.shift, buttonDown) as boolean;

    return { own, event };
};

let now = 0;

beforeEach(() =>
{
    now = 1000;
    vi.spyOn(Date, 'now').mockImplementation(() => now);
});

afterEach(() =>
{
    sent.length = 0;
    vi.restoreAllMocks();
});

describe('dragging the own avatar to turn it', () =>
{
    it('turns it locally while dragged and sends a look at the tile it faces on the release', () =>
    {
        const { own, event } = fixture();

        expect(event(DOWN, 100, 100)).toBe(false);
        now += 300;
        expect(event(MOVE, 105, 100)).toBe(true);
        expect(event(MOVE, 160, 100)).toBe(true);
        expect(own.getDirection().x).toBe(135);
        expect(own.head()).toBe(135);

        expect(event(UP, 160, 100)).toBe(false);
        expect(sent).toHaveLength(1);
        expect((sent[0] as { getMessageArray(): number[] }).getMessageArray()).toEqual([ 6, 6 ]);

        // The click that follows the release does not walk or select.
        expect(event(CLICK, 160, 100)).toBe(true);
        expect(event(CLICK, 160, 100)).toBe(false);
    });

    it('leaves a quick drag to the room', () =>
    {
        const { own, event } = fixture();

        event(DOWN, 100, 100);
        now += 50;
        expect(event(MOVE, 160, 100)).toBe(false);
        now += 500;
        expect(event(MOVE, 260, 100)).toBe(false);
        event(UP, 260, 100);

        expect(own.getDirection().x).toBe(90);
        expect(sent).toHaveLength(0);
        expect(event(CLICK, 260, 100)).toBe(false);
    });

    it('puts the avatar back when the drag ends without a release on the room', () =>
    {
        const { own, event } = fixture();

        event(DOWN, 100, 100);
        now += 300;
        event(MOVE, 105, 100);
        event(MOVE, 160, 100);
        expect(event(MOVE, 170, 100, false)).toBe(false);

        expect(own.getDirection().x).toBe(90);
        expect(own.head()).toBe(90);
        expect(sent).toHaveLength(0);
    });

    it('starts no turn on another avatar, a seated one, with a modifier, for a spectator or while moving furni', () =>
    {
        const cases = [
            fixture({ hit: avatar(9) }),
            fixture({ hit: avatar(OWN, 'sit') }),
            fixture({ spectator: true }),
            fixture({ operation: RoomObjectOperationType.OBJECT_MOVE })
        ];

        for(const { event } of cases)
        {
            event(DOWN, 100, 100);
            now += 300;
            expect(event(MOVE, 160, 100)).toBe(false);
        }

        const { event } = fixture();

        event(DOWN, 100, 100, true, { shift: true });
        now += 300;
        expect(event(MOVE, 160, 100)).toBe(false);
    });
});
