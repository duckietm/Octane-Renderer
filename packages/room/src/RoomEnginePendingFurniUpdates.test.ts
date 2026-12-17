import { LegacyDataType } from '@octane/api';
import { Vector3d } from '@octane/utils';
import { describe, expect, it, vi } from 'vitest';
import { RoomEngine } from './RoomEngine';
import { RoomFurnitureData } from './utils/RoomFurnitureData';
import { RoomInstanceData } from './utils/RoomInstanceData';

vi.mock('./GetRoomEngine', () => ({ GetRoomEngine: () => null }));
vi.mock('./GetRoomManager', () => ({ GetRoomManager: () => null }));
vi.mock('./GetRoomMessageHandler', () => ({ GetRoomMessageHandler: () => null }));

/** Furni are built a few per frame; an update for one still waiting used to be dropped, so it appeared as first sent. */
const setup = () =>
{
    const instanceData = new RoomInstanceData(5);
    const engine = Object.create(RoomEngine.prototype) as RoomEngine;

    Object.assign(engine, {
        getRoomObjectFloor: () => null,
        getRoomObjectWall: () => null,
        getRoomInstanceData: (roomId: number) => (roomId === 5 ? instanceData : null)
    });

    const floor = new RoomFurnitureData(9, 1, 'chair', new Vector3d(1, 1, 0), new Vector3d(0), 0, new LegacyDataType(), 0);
    const wall = new RoomFurnitureData(11, 2, 'poster', new Vector3d(2, 2, 1), new Vector3d(90), 0, new LegacyDataType());

    instanceData.addPendingFurnitureFloor(floor);
    instanceData.addPendingFurnitureWall(wall);

    return { engine, instanceData, floor, wall };
};

describe('RoomEngine updates for furni not built yet', () =>
{
    it('moves, turns and switches a waiting floor item, keeping it in the waiting list', () =>
    {
        const { engine, instanceData, floor } = setup();
        const data = new LegacyDataType();

        expect(engine.updateRoomObjectFloor(5, 9, new Vector3d(4, 3, 1), new Vector3d(2), 1, data, 7)).toBe(true);

        expect([ floor.location.x, floor.location.y, floor.location.z, floor.direction.x ]).toEqual([ 4, 3, 1, 2 ]);
        expect(floor.state).toBe(1);
        expect(floor.data).toBe(data);
        expect(floor.extra).toBe(7);
        expect(instanceData.peekPendingFurnitureFloor(9)).toBe(floor);
    });

    it('keeps the place of a state-only update, and lands a roll at its end', () =>
    {
        const { engine, floor } = setup();

        engine.updateRoomObjectFloor(5, 9, null, null, 2, null);
        expect([ floor.location.x, floor.location.y, floor.state ]).toEqual([ 1, 1, 2 ]);

        engine.rollRoomObjectFloor(5, 9, new Vector3d(1, 1, 0), new Vector3d(1, 2, 0.5));
        expect([ floor.location.x, floor.location.y, floor.location.z ]).toEqual([ 1, 2, 0.5 ]);
    });

    it('keeps a new height and expiry for the build', () =>
    {
        const { engine, floor } = setup();

        expect(engine.updateRoomObjectFloorHeight(5, 9, 3.5)).toBe(true);
        expect(engine.updateRoomObjectFloorExpiration(5, 9, 600)).toBe(true);

        expect(floor.sizeZ).toBe(3.5);
        expect(floor.expiryTime).toBe(600);
    });

    it('updates a waiting wall item, its text as legacy data', () =>
    {
        const { engine, wall } = setup();

        expect(engine.updateRoomObjectWall(5, 11, new Vector3d(3, 2, 1), new Vector3d(180), 1, 'on')).toBe(true);

        expect([ wall.location.x, wall.direction.x, wall.state ]).toEqual([ 3, 180, 1 ]);
        expect(wall.data?.getLegacyString()).toBe('on');
    });

    it('still answers false for furni that is neither built nor waiting', () =>
    {
        const { engine } = setup();

        expect(engine.updateRoomObjectFloor(5, 99, null, null, 1, null)).toBe(false);
        expect(engine.updateRoomObjectFloor(6, 9, null, null, 1, null)).toBe(false);
    });
});
