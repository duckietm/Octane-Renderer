import { IRoomObjectController, RoomObjectCategory } from '@octane/api';
import { afterEach, describe, expect, it, vi } from 'vitest';

const runner = { items: new Set<{ contextChange: () => void }>() };
const renderer = {
    runners: {
        contextChange: {
            add: (item: { contextChange: () => void }) => runner.items.add(item),
            remove: (item: { contextChange: () => void }) => runner.items.delete(item)
        }
    }
};
const made: { type: string; disposed: boolean }[] = [];

vi.mock('./GetRoomEngine', () => ({ GetRoomEngine: () => null }));
vi.mock('./GetRoomManager', () => ({ GetRoomManager: () => null }));
vi.mock('@octane/utils', async (original) => ({ ...(await original<object>()), GetRenderer: () => renderer }));
vi.mock('./GetRoomContentLoader', () => ({
    GetRoomContentLoader: () => ({
        isLoaderType: (type: string) => type !== 'room',
        getCollection: (type: string) => (type === 'loading_furni' ? null : { data: { visualizationType: `${ type }_vis` } })
    })
}));
vi.mock('./GetRoomObjectVisualizationFactory', () => ({
    GetRoomObjectVisualizationFactory: () => ({
        getVisualization: (type: string) =>
        {
            const visualization = { type, disposed: false, asset: null, object: null, initialize: () => true, dispose: () =>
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

afterEach(() =>
{
    runner.items.clear();
    made.length = 0;
});

describe('room visualizations after a lost GPU context', () =>
{
    const fixture = () =>
    {
        const rooms = new RoomManager();
        const room = rooms.createRoomInstance('1');

        if(!room) throw new Error('the room was not created');

        const add = (id: number, type: string, category: number) =>
        {
            const object = room.createRoomObject(id, 1, type, category) as IRoomObjectController;
            const old = { type: 'old', disposed: false, object: null, dispose: () =>
            {
                old.disposed = true;
            } };

            object.setVisualization(old as never);

            return { object, old };
        };

        return { rooms, add };
    };

    it('gives every loaded room object a new visualization on the next update after a context change', () =>
    {
        const { rooms, add } = fixture();
        const plane = add(1, 'room', RoomObjectCategory.ROOM);
        const chair = add(2, 'chair', RoomObjectCategory.FLOOR);

        rooms.update(0);
        expect(made).toHaveLength(0);

        for(const item of runner.items) item.contextChange();
        expect(made).toHaveLength(0);

        rooms.update(16);

        expect(plane.old.disposed).toBe(true);
        expect(chair.old.disposed).toBe(true);
        expect((plane.object.visualization as unknown as { type: string }).type).toBe('room');
        expect((chair.object.visualization as unknown as { type: string }).type).toBe('chair_vis');

        rooms.update(32);
        expect(made).toHaveLength(2);
    });

    it('leaves an object whose content is still loading with its placeholder', () =>
    {
        const { rooms, add } = fixture();
        const loading = add(3, 'loading_furni', RoomObjectCategory.FLOOR);

        rooms.update(0);
        for(const item of runner.items) item.contextChange();
        rooms.update(16);

        expect(loading.old.disposed).toBe(false);
    });

    it('stops listening when disposed', () =>
    {
        const { rooms } = fixture();

        rooms.update(0);
        expect(runner.items.size).toBe(1);

        rooms.dispose();
        expect(runner.items.size).toBe(0);
    });
});
