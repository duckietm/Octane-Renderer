import { GetEventDispatcher, OctaneSettingsEvent, RoomEngineEvent } from '@octane/events';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SoundManager } from '../SoundManager';

vi.mock('../music/MusicController', () => ({
    MusicController: class
    {
        public init()
        {}
        public dispose()
        {}
        public updateVolume()
        {}
    }
}));

vi.mock('@octane/communication', async importOriginal => ({
    ...(await importOriginal<typeof import('@octane/communication')>()),
    GetCommunication: () => ({
        registerMessageEvent: <T>(event: T): T => event,
        removeMessageEvent: (): void => undefined
    })
}));

const settings = (volumeWired: number): OctaneSettingsEvent =>
{
    const event = new OctaneSettingsEvent();

    event.volumeSystem = 50;
    event.volumeFurni = 50;
    event.volumeTrax = 50;
    event.volumeSoundboard = 80;
    event.volumeWired = volumeWired;

    return event;
};

describe('SoundManager WIRED volume', () =>
{
    const managers: SoundManager[] = [];

    afterEach(() =>
    {
        for(const manager of managers.splice(0)) manager.dispose();
    });

    it('starts at full volume in the snapshot', () =>
    {
        const manager = new SoundManager();

        expect(manager.wiredVolume).toBe(1);
        expect(manager.getVolumesSnapshot().wired).toBe(1);
    });

    it('takes the WIRED volume from the settings and hands it to the sample player', async () =>
    {
        const manager = new SoundManager();

        managers.push(manager);
        await manager.init();

        const first = manager.getVolumesSnapshot();

        GetEventDispatcher().dispatchEvent(settings(40));

        expect(manager.wiredVolume).toBe(0.4);
        expect(manager.wiredSamplePlayer.volume).toBe(0.4);
        expect(manager.getVolumesSnapshot()).not.toBe(first);
        expect(manager.getVolumesSnapshot().wired).toBe(0.4);
    });

    it('follows the room the engine enters and stops samples when it leaves', async () =>
    {
        const manager = new SoundManager();

        managers.push(manager);
        await manager.init();

        GetEventDispatcher().dispatchEvent(new RoomEngineEvent(RoomEngineEvent.INITIALIZED, 77));
        expect(manager.wiredSamplePlayer.roomId).toBe(77);

        GetEventDispatcher().dispatchEvent(new RoomEngineEvent(RoomEngineEvent.DISPOSED, 77));
        expect(manager.wiredSamplePlayer.roomId).toBe(-1);
    });
});
