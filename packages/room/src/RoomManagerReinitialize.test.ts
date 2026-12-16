import { describe, expect, it, vi } from 'vitest';

const made: { disposed: boolean }[] = [];

vi.mock('./GetRoomEngine', () => ({ GetRoomEngine: () => null }));
vi.mock('./GetRoomManager', () => ({ GetRoomManager: () => null }));
vi.mock('./GetRoomContentLoader', () => ({
    GetRoomContentLoader: () => ({ getCollection: () => ({ data: { visualizationType: 'furniture_vis', logicType: 'furniture_logic' } }) })
}));
vi.mock('./GetRoomObjectVisualizationFactory', () => ({
    GetRoomObjectVisualizationFactory: () => ({
        getVisualization: () =>
        {
            const visualization = { disposed: false, asset: null, initialize: () => false, dispose: () =>
            {
                visualization.disposed = true;
            } };

            made.push(visualization);

            return visualization;
        },
        getVisualizationData: () => ({})
    })
}));

import { RoomManager } from './RoomManager';

describe('reloading a furni type whose visualization fails to initialize', () =>
{
    it('removes the object through its room and disposes the unused visualization', () =>
    {
        const removed: string[] = [];
        const object = { id: 7, type: 'chair' };
        const manager = { objects: { getValues: () => [ object ] }, removeObject: vi.fn() };
        const room = {
            id: 'room_1',
            managers: new Map([ [ 10, manager ] ]),
            removeRoomObject: (id: number, category: number) => removed.push(`${ id }:${ category }`)
        };
        const roomManager = Object.create(RoomManager.prototype) as RoomManager;

        Object.assign(roomManager, { _rooms: new Map([ [ 'room_1', room ] ]) });
        (roomManager as unknown as { reinitializeRoomObjectsByType: (type: string) => void }).reinitializeRoomObjectsByType('chair');

        expect(removed).toEqual([ '7:10' ]);
        expect(manager.removeObject).not.toHaveBeenCalled();
        expect(made.map(visualization => visualization.disposed)).toEqual([ true ]);
    });
});
