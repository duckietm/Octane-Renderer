import { describe, expect, it } from 'vitest';
import { EvaWireFormat } from '../../../../codec/evawire/EvaWireFormat';
import { IHotelViewLandingScene } from '../../../parser';
import { HotelViewLandingSaveSceneComposer } from '../HotelViewLandingSaveSceneComposer';

const scene = (backgroundUnderToolbar: boolean, christmasEnabled = false): IHotelViewLandingScene => ({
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
    backgroundUnderToolbar,
    christmasEnabled
});

const lastByte = (composer: HotelViewLandingSaveSceneComposer) =>
{
    const bytes = new Uint8Array(new EvaWireFormat().encode(1, composer.getMessageArray())?.getBuffer() ?? new ArrayBuffer(0));

    return bytes[bytes.length - 1];
};

describe('HotelViewLandingSaveSceneComposer', () =>
{
    it('sends the "background under the toolbar" flag after the hall of fame currency, then the Christmas flag', () =>
    {
        const off = new HotelViewLandingSaveSceneComposer(scene(false)).getMessageArray();
        const on = new HotelViewLandingSaveSceneComposer(scene(true, true)).getMessageArray();

        expect(off).toHaveLength(17);
        expect(off.slice(-4)).toEqual([ 'achievement_score', 0, false, false ]);
        expect(on.slice(-2)).toEqual([ true, true ]);
    });

    it('writes the two flags as the last bytes of the packet', () =>
    {
        const off = new Uint8Array(new EvaWireFormat().encode(1, new HotelViewLandingSaveSceneComposer(scene(false)).getMessageArray())?.getBuffer() ?? new ArrayBuffer(0));
        const on = new Uint8Array(new EvaWireFormat().encode(1, new HotelViewLandingSaveSceneComposer(scene(true, true)).getMessageArray())?.getBuffer() ?? new ArrayBuffer(0));

        // "achievement_score", the int currency type, then one byte per flag.
        expect(Array.from(off.slice(-6))).toEqual([ 0, 0, 0, 0, 0, 0 ]);
        expect(Array.from(on.slice(-6))).toEqual([ 0, 0, 0, 0, 1, 1 ]);
        expect(lastByte(new HotelViewLandingSaveSceneComposer(scene(true)))).toBe(0);
        expect(lastByte(new HotelViewLandingSaveSceneComposer(scene(false, true)))).toBe(1);
    });

    it('leaves the decoration off for a scene that never said', () =>
    {
        const unsaid = scene(true);

        Reflect.deleteProperty(unsaid, 'christmasEnabled');

        expect(new HotelViewLandingSaveSceneComposer(unsaid).getMessageArray()[16]).toBe(false);
    });

    it('keeps the background under the toolbar for a scene that never said', () =>
    {
        const unsaid = scene(true);

        Reflect.deleteProperty(unsaid, 'backgroundUnderToolbar');

        expect(new HotelViewLandingSaveSceneComposer(unsaid).getMessageArray()[15]).toBe(true);
    });
});
