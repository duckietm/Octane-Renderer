import { BinaryReader, BinaryWriter } from '@octane/utils';
import { describe, expect, it } from 'vitest';
import { EvaWireDataWrapper } from '../../../../codec/evawire/EvaWireDataWrapper';
import { EvaWireFormat } from '../../../../codec/evawire/EvaWireFormat';
import { MoodlightSettingsSaveComposer } from '../../../outgoing/room/furniture/dimmer/MoodlightSettingsSaveComposer';
import { RoomDimmerPresetsMessageParser } from './RoomDimmerPresetsMessageParser';

const wrap = (writer: BinaryWriter) => new EvaWireDataWrapper(0, new BinaryReader(writer.getBuffer() ?? new ArrayBuffer(0)));

const presets = (tail: (writer: BinaryWriter) => void) =>
{
    const writer = new BinaryWriter();

    writer.writeInt(3);
    writer.writeInt(2);

    for(let id = 1; id <= 3; id++)
    {
        writer.writeInt(id);
        writer.writeInt(1);
        writer.writeString('#74F5F5');
        writer.writeInt(255);
    }

    tail(writer);

    const parser = new RoomDimmerPresetsMessageParser();

    parser.flush();
    parser.parse(wrap(writer));

    return parser;
};

describe('dimmer presets: keep the furniture lights unchanged', () =>
{
    it('reads the per-preset flags Polaris sends after the item id', () =>
    {
        const parser = presets(writer =>
        {
            writer.writeByte(1);
            writer.writeInt(812);
            writer.writeInt(3);
            writer.writeByte(0);
            writer.writeByte(1);
            writer.writeByte(0);
        });

        expect(parser.isOn).toBe(true);
        expect(parser.itemId).toBe(812);
        expect([0, 1, 2].map(i => parser.getPreset(i)?.keepLights)).toEqual([false, true, false]);
    });

    it('leaves every preset without the flag when a server sends no tail', () =>
    {
        const parser = presets(writer =>
        {
            writer.writeByte(0);
            writer.writeInt(5);
        });

        expect(parser.itemId).toBe(5);
        expect([0, 1, 2].map(i => parser.getPreset(i)?.keepLights)).toEqual([false, false, false]);
    });

    it('sends the flag where Flash sent its always-false second boolean', () =>
    {
        expect(new MoodlightSettingsSaveComposer(2, 1, '#0053F7', 200, true, true).getMessageArray()).toEqual([2, 1, '#0053F7', 200, true, true]);
        expect(new MoodlightSettingsSaveComposer(2, 1, '#0053F7', 200, false).getMessageArray()).toEqual([2, 1, '#0053F7', 200, false, false]);
        expect(new EvaWireFormat().encode(1, [2, 1, '#0053F7', 200, true, true])?.getBuffer().byteLength).toBeGreaterThan(0);
    });
});
