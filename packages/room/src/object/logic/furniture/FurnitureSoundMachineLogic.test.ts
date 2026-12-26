import { IRoomObjectController } from '@octane/api';
import { Vector3d } from '@octane/utils';
import { describe, expect, it, vi } from 'vitest';
import { FurnitureSoundMachineLogic } from './FurnitureSoundMachineLogic';

describe('FurnitureSoundMachineLogic', () =>
{
    it('opens the playlist window like the jukebox', () =>
    {
        const logic = new FurnitureSoundMachineLogic();
        const dispatched: string[] = [];

        logic.eventDispatcher = { dispatchEvent: (event: { type: string }) => dispatched.push(event.type) } as unknown as typeof logic.eventDispatcher;
        logic.setObject({ id: 1, type: 'sound_machine*1', setLogic: vi.fn(), getLocation: () => new Vector3d(), model: { getValue: vi.fn(), setValue: vi.fn() }, getState: () => 0 } as unknown as IRoomObjectController);
        logic.useObject();

        expect(dispatched).toEqual([ 'ROWRE_JUKEBOX_PLAYLIST_EDITOR', 'ROSCE_STATE_CHANGE' ]);
        expect(logic.getEventTypes()).toContain('ROFCAE_JUKEBOX_INIT');
    });
});
