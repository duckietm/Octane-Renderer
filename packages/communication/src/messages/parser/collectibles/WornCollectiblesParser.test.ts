import { BinaryReader, BinaryWriter } from '@octane/utils';
import { describe, expect, it } from 'vitest';
import { EvaWireDataWrapper } from '../../../codec/evawire/EvaWireDataWrapper';
import { WornCollectiblesParser } from './WornCollectiblesParser';

const wrap = (writer: BinaryWriter) => new EvaWireDataWrapper(0, new BinaryReader(writer.getBuffer() ?? new ArrayBuffer(0)));

const writeProduct = (writer: BinaryWriter, code: string) =>
{
    writer.writeInt(11);
    writer.writeString('4021');
    writer.writeString(code);
};

describe('worn collectibles', () =>
{
    it('reads the room unit and each worn collectible with its serial and series size', () =>
    {
        const writer = new BinaryWriter();

        writer.writeInt(12);
        writer.writeInt(2);
        writer.writeByte(1);
        writeProduct(writer, 'look');
        writer.writeInt(2);
        writer.writeInt(50);
        writer.writeByte(0);
        writeProduct(writer, 'hat');
        writer.writeInt(4);
        writer.writeInt(0);

        const parser = new WornCollectiblesParser();

        expect(parser.parse(wrap(writer))).toBe(true);
        expect(parser.roomUnitId).toBe(12);
        expect(parser.items.map(item => [ item.avatar, item.productCode, item.serial, item.seriesSize ])).toEqual([
            [ true, 'look', 2, 50 ],
            [ false, 'hat', 4, 0 ]
        ]);
        expect(parser.items[1].productTypeId).toBe(11);
        expect(parser.items[1].itemTypeId).toBe('4021');
    });
});
