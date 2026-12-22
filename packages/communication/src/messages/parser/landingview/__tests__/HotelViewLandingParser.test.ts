import { describe, expect, it } from 'vitest';
import { BinaryReader, BinaryWriter } from '@octane/utils';
import { EvaWireDataWrapper } from '../../../../codec/evawire/EvaWireDataWrapper';
import { HotelViewLandingSaveSceneComposer } from '../../../outgoing/landingview/HotelViewLandingSaveSceneComposer';
import { HotelViewLandingParser } from '../HotelViewLandingParser';

// Polaris' HotelViewLandingComposer: scene urls, slots, Hall of Fame, positions, the toolbar flag, then the Christmas flag.
const landingPacket = (toolbarFlag: boolean | null, christmasFlag: boolean | null = null) =>
{
    const writer = new BinaryWriter();

    writer.writeByte(1);
    for(const url of ['bg.png', 'left.png', 'right.png', 'drape.png']) writer.writeString(url);
    writer.writeInt(0);
    writer.writeByte(0);
    writer.writeString('latest_registered');
    writer.writeInt(0);
    writer.writeInt(0);
    for(const value of [10, 20, 30, 40, 50, 60, 70, 80]) writer.writeInt(value);

    if(toolbarFlag !== null) writer.writeByte(toolbarFlag ? 1 : 0);
    if(christmasFlag !== null) writer.writeByte(christmasFlag ? 1 : 0);

    const parser = new HotelViewLandingParser();

    parser.flush();
    parser.parse(new EvaWireDataWrapper(0, new BinaryReader(writer.getBuffer())));

    return parser.scene;
};

describe('HotelViewLandingParser toolbar option', () =>
{
    it('reads a view that ends on top of the toolbar', () =>
    {
        const scene = landingPacket(false);

        expect(scene.backgroundUnderToolbar).toBe(false);
        expect(scene.hallOfFameY).toBe(80);
    });

    it('reads a background that runs on behind the toolbar', () =>
    {
        expect(landingPacket(true).backgroundUnderToolbar).toBe(true);
    });

    it('keeps the background under the toolbar for a server that sends no flag', () =>
    {
        const scene = landingPacket(null);

        expect(scene.backgroundUnderToolbar).toBe(true);
        expect(scene.drapeY).toBe(60);
    });

    it('sends the choice after the hall of fame currency of a saved scene', () =>
    {
        const scene = { ...landingPacket(true), backgroundUnderToolbar: false };
        const data = new HotelViewLandingSaveSceneComposer(scene).getMessageArray();

        expect(data).toHaveLength(17);
        expect(data[15]).toBe(false);
        expect(data[14]).toBe(0);
    });
});

describe('HotelViewLandingParser Christmas option', () =>
{
    it('reads the Christmas flag after the toolbar flag', () =>
    {
        const scene = landingPacket(false, true);

        expect(scene.christmasEnabled).toBe(true);
        expect(scene.backgroundUnderToolbar).toBe(false);
    });

    it('leaves the decoration off for a server that sends no flag', () =>
    {
        expect(landingPacket(true).christmasEnabled).toBe(false);
        expect(landingPacket(null).christmasEnabled).toBe(false);
    });

    it('sends the Christmas flag as the last field of a saved scene', () =>
    {
        const on = new HotelViewLandingSaveSceneComposer({ ...landingPacket(true), christmasEnabled: true }).getMessageArray();
        const off = new HotelViewLandingSaveSceneComposer(landingPacket(true)).getMessageArray();

        expect(on[16]).toBe(true);
        expect(off[16]).toBe(false);
    });
});
