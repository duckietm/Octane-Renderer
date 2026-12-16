import { IRoomObjectController, IRoomObjectModel, IVector3D, RoomObjectVariable } from '@octane/api';
import { Vector3d } from '@octane/utils';
import { describe, expect, it } from 'vitest';
import { ObjectFurnitureTransparencyUpdateMessage } from '../../messages';
import { PetLogic } from './PetLogic';

const setup = () =>
{
    const store = new Map<string, unknown>();
    const model = {
        getValue: (key: string) => store.get(key),
        setValue: (key: string, value: unknown) => store.set(key, value)
    } as unknown as IRoomObjectModel;
    const location = new Vector3d();
    const direction = new Vector3d();
    const object = {
        getLocation: () => location,
        setLocation: (vector: IVector3D) => vector && location.assign(vector),
        getDirection: () => direction,
        setDirection: (vector: IVector3D) => vector && direction.assign(vector),
        setLogic: () => null,
        model
    } as unknown as IRoomObjectController;
    const logic = new PetLogic();

    logic.setObject(object);

    return { logic, store };
};

describe('PetLogic wired effects', () =>
{
    it('takes a wired transparency as users and bots do', () =>
    {
        const { logic, store } = setup();

        logic.processUpdateMessage(new ObjectFurnitureTransparencyUpdateMessage(60, true, 0, true));

        expect(store.get(RoomObjectVariable.FURNITURE_WIRED_TRANSPARENCY)).toBe(60);
        expect(store.get(RoomObjectVariable.FURNITURE_WIRED_CLICK_THROUGH)).toBe(1);
    });

    it('lets go of its object when disposed', () =>
    {
        const { logic } = setup();

        logic.dispose();

        expect(logic.object).toBeNull();
    });
});

describe('pet wired look and room cleanup (source)', () =>
{
    it('reads wired opacity and highlight in the pet visualization', async () =>
    {
        const { readFileSync } = await import('node:fs');
        const { join } = await import('node:path');
        const source = readFileSync(join(__dirname, '../visualization/pet/PetVisualization.ts'), 'utf8');

        expect(source).toContain('this.updateWiredAppearance(model, alphaMultiplier);');
    });

    it('forgets a left room\'s paint and stale tile map', async () =>
    {
        const { readFileSync } = await import('node:fs');
        const { join } = await import('node:path');
        const source = readFileSync(join(__dirname, '../../RoomEngine.ts'), 'utf8');
        const removal = source.slice(source.indexOf('public removeRoomInstance('), source.indexOf('RoomEngineEvent.DISPOSED, roomId'));

        expect(removal).toContain('this._roomDatas.delete(roomId);');
        expect(removal).toContain('this._staleTileObjectMaps.delete(roomId);');
    });
});
