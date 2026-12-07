import { describe, expect, it } from 'vitest';
import { BinaryReader, BinaryWriter } from '@octane/utils';
import { EvaWireDataWrapper } from '../../../../codec/evawire/EvaWireDataWrapper';
import { PresentOpenedMessageParser } from './PresentOpenedMessageParser';

const opened = (itemType: string, classId: number, productCode: string, amount: number | null) =>
{
    const writer = new BinaryWriter();

    writer.writeString(itemType);
    writer.writeInt(classId);
    writer.writeString(productCode);
    writer.writeInt(0);
    writer.writeString('');
    writer.writeByte(0);
    writer.writeString('');

    if(amount !== null) writer.writeInt(amount);

    const parser = new PresentOpenedMessageParser();

    parser.flush();
    parser.parse(new EvaWireDataWrapper(0, new BinaryReader(writer.getBuffer())));

    return parser;
};

describe('PresentOpenedMessageParser', () =>
{
    it('reads the amount of a present that held currency', () =>
    {
        const parser = opened('c', -1, 'Credits', 500);

        expect(parser.itemType).toBe('c');
        expect(parser.classId).toBe(-1);
        expect(parser.productCode).toBe('Credits');
        expect(parser.amount).toBe(500);
    });

    it('reads a present of furni, which ends before the amount', () =>
    {
        const parser = opened('s', 1234, 'throne', null);

        expect(parser.productCode).toBe('throne');
        expect(parser.amount).toBe(0);
    });
});
