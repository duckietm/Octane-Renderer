import { describe, expect, it } from 'vitest';
import { EvaWireFormat } from '../../../../codec/evawire/EvaWireFormat';
import { IHotelViewLandingScene } from '../../../parser';
import { HotelViewLandingSaveSceneComposer } from '../HotelViewLandingSaveSceneComposer';

const scene = (backgroundUnderToolbar: boolean): IHotelViewLandingScene => ({
    backgroundUrl: 'bg.png',
    leftUrl: 'left.png',
    rightUrl: 'right.png',
    drapeUrl: '',
    leftX: 353,
    leftY: 1000,
    rightX: 2000,
    rightY: 1034,
    drapeX: -1,
    drapeY: -1,
    hallOfFameX: 200,
    hallOfFameY: 588,
    hallOfFameEnabled: false,
    hallOfFameMode: 'achievement_score',
    hallOfFameCurrencyType: 0,
    hallOfFameUsers: [],
    backgroundUnderToolbar
});

const lastByte = (composer: HotelViewLandingSaveSceneComposer) =>
{
    const bytes = new Uint8Array(new EvaWireFormat().encode(1, composer.getMessageArray())?.getBuffer() ?? new ArrayBuffer(0));

    return bytes[bytes.length - 1];
};

describe('HotelViewLandingSaveSceneComposer', () =>
{
    it('ends with the "background under the toolbar" flag, after the hall of fame currency', () =>
    {
        const off = new HotelViewLandingSaveSceneComposer(scene(false)).getMessageArray();
        const on = new HotelViewLandingSaveSceneComposer(scene(true)).getMessageArray();

        expect(off).toHaveLength(16);
        expect(off.slice(-3)).toEqual([ 'achievement_score', 0, false ]);
        expect(on[15]).toBe(true);
    });

    it('writes the flag as the last byte of the packet', () =>
    {
        const off = new Uint8Array(new EvaWireFormat().encode(1, new HotelViewLandingSaveSceneComposer(scene(false)).getMessageArray())?.getBuffer() ?? new ArrayBuffer(0));
        const on = new Uint8Array(new EvaWireFormat().encode(1, new HotelViewLandingSaveSceneComposer(scene(true)).getMessageArray())?.getBuffer() ?? new ArrayBuffer(0));

        // "achievement_score", the int currency type, then one byte for the flag.
        expect(Array.from(off.slice(-5))).toEqual([ 0, 0, 0, 0, 0 ]);
        expect(Array.from(on.slice(-5))).toEqual([ 0, 0, 0, 0, 1 ]);
        expect(lastByte(new HotelViewLandingSaveSceneComposer(scene(true)))).toBe(1);
    });

    it('keeps the background under the toolbar for a scene that never said', () =>
    {
        const unsaid = scene(true);

        Reflect.deleteProperty(unsaid, 'backgroundUnderToolbar');

        expect(new HotelViewLandingSaveSceneComposer(unsaid).getMessageArray()[15]).toBe(true);
    });
});
