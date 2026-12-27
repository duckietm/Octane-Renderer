import { BinaryReader, BinaryWriter } from '@octane/utils';
import { describe, expect, it } from 'vitest';
import { EvaWireDataWrapper } from '../../../../codec/evawire/EvaWireDataWrapper';
import { ChestNotificationMessageParser } from './ChestNotificationMessageParser';

const parse = (roomId: number | null) =>
{
    const writer = new BinaryWriter();

    writer.writeInt(9);
    writer.writeInt(1);
    writer.writeString('Dune');
    writer.writeString('Paul');
    writer.writeInt(3);

    if(roomId !== null) writer.writeInt(roomId);

    const parser = new ChestNotificationMessageParser();

    parser.flush();
    parser.parse(new EvaWireDataWrapper(0, new BinaryReader(writer.getBuffer() ?? new ArrayBuffer(0))));

    return parser;
};

describe('ChestNotificationMessageParser', () =>
{
    it('reads the chest\'s room when the server sends it', () =>
    {
        const parser = parse(55);

        expect([ parser.chestId, parser.reason, parser.chestName, parser.actorName, parser.amount, parser.roomId ]).toEqual([ 9, 1, 'Dune', 'Paul', 3, 55 ]);
    });

    it('takes a packet without a room as an unknown room', () => expect(parse(null).roomId).toBe(0));
});
