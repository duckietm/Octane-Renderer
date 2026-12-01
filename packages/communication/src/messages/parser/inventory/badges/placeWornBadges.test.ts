import { describe, expect, it } from 'vitest';
import { IBinaryWriter } from '@octane/api';
import { BinaryReader, BinaryWriter } from '@octane/utils';
import { EvaWireDataWrapper } from '../../../../codec/evawire/EvaWireDataWrapper';
import { UserCurrentBadgesParser } from '../../user/data/UserCurrentBadgesParser';
import { BadgesParser } from './BadgesParser';
import { placeWornBadges } from './placeWornBadges';

const wrapperOf = (header: number, body: IBinaryWriter) => new EvaWireDataWrapper(header, new BinaryReader(body.getBuffer() ?? new ArrayBuffer(0)));

describe('placeWornBadges', () =>
{
    it('puts each badge at the index of its slot and keeps the gaps', () =>
    {
        expect(placeWornBadges([ { slotId: 5, badgeCode: 'E' }, { slotId: 2, badgeCode: 'B' }, { slotId: 3, badgeCode: 'C' } ])).toEqual([ '', 'B', 'C', '', 'E' ]);
    });

    it('gives a badge without a usable slot the first free place', () =>
    {
        expect(placeWornBadges([ { slotId: 2, badgeCode: 'B' }, { slotId: 0, badgeCode: 'X' }, { slotId: 2, badgeCode: 'Y' } ])).toEqual([ 'X', 'B', 'Y' ]);
    });
});

describe('worn badge parsers keep the slot layout', () =>
{
    it('UserCurrentBadgesParser', () =>
    {
        const writer = new BinaryWriter();

        writer.writeInt(42).writeInt(2);
        writer.writeInt(4).writeString('TAIL').writeInt(10).writeInt(1);
        writer.writeInt(1).writeString('HEAD').writeInt(3).writeInt(2);

        const parser = new UserCurrentBadgesParser();

        parser.flush();
        expect(parser.parse(wrapperOf(1087, writer))).toBe(true);
        expect(parser.userId).toBe(42);
        expect(parser.badges).toEqual([ 'HEAD', '', '', 'TAIL' ]);
        expect(parser.badgeDetails.map((badge) => badge.slotId)).toEqual([ 4, 1 ]);
    });

    it('BadgesParser', () =>
    {
        const writer = new BinaryWriter();

        writer.writeInt(2);
        writer.writeInt(7).writeString('HEAD').writeInt(3).writeInt(2);
        writer.writeInt(8).writeString('TAIL').writeInt(10).writeInt(1);
        writer.writeInt(2);
        writer.writeInt(5).writeString('TAIL');
        writer.writeInt(2).writeString('HEAD');

        const parser = new BadgesParser();

        parser.flush();
        expect(parser.parse(wrapperOf(717, writer))).toBe(true);
        expect(parser.getActiveBadgeCodes()).toEqual([ '', 'HEAD', '', '', 'TAIL' ]);
    });
});
