import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
    effects: [] as unknown[],
    failing: new Set<string>(),
    dispatched: [] as string[]
}));

vi.mock('@octane/configuration', () => ({
    GetConfiguration: () => ({
        getValue: (key: string) => (key === 'camera.available.effects' ? mocks.effects : 'https://images.test/')
    })
}));

vi.mock('@octane/assets', () => ({
    GetAssetManager: () => ({
        downloadAsset: async (url: string) =>
        {
            if([ ...mocks.failing ].some(name => url.endsWith(`/${ name }.png`))) throw new Error('404');

            return true;
        },
        getTexture: (url: string) => ({ url })
    })
}));

vi.mock('@octane/events', () => ({
    GetEventDispatcher: () => ({ dispatchEvent: (event: { type: string }) => mocks.dispatched.push(event.type) }),
    RoomCameraWidgetManagerEvent: class
    {
        public static INITIALIZED = 'RCWME_INITIALIZED';

        constructor(public type: string)
        {}
    }
}));

import { RoomCameraWidgetManager } from '../RoomCameraWidgetManager';

describe('RoomCameraWidgetManager.init', () =>
{
    beforeEach(() =>
    {
        mocks.failing.clear();
        mocks.dispatched.length = 0;
        mocks.effects = [
            { name: 'hearts', minLevel: 0, enabled: true },
            { name: 'broken', minLevel: 0, enabled: true },
            { name: 'stars', minLevel: 1, enabled: true }
        ];
    });

    it('leaves out only an effect whose texture fails to download, and still reports it is ready', async () =>
    {
        mocks.failing.add('broken');

        const manager = new RoomCameraWidgetManager();

        await manager.init();

        expect([ ...manager.effects.keys() ]).toEqual([ 'hearts', 'stars' ]);
        expect(mocks.dispatched).toEqual([ 'RCWME_INITIALIZED' ]);
    });
});
