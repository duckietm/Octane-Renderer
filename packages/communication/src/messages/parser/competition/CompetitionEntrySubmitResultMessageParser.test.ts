import { describe, expect, it } from 'vitest';
import { BinaryReader, BinaryWriter } from '@octane/utils';
import { EvaWireDataWrapper } from '../../../codec/evawire/EvaWireDataWrapper';
import { CompetitionEntrySubmitResultMessageParser } from './CompetitionEntrySubmitResultMessageParser';

/** goal id, goal code, result, the required furni, then the missing ones. */
const packet = (required: string[], missing: string[]) =>
{
    const body = new BinaryWriter();

    body.writeInt(12);
    body.writeString('room_comp');
    body.writeInt(CompetitionEntrySubmitResultMessageParser.PREREQUISITES_NOT_MET);
    body.writeInt(required.length);
    for(const name of required) body.writeString(name);
    body.writeInt(missing.length);
    for(const name of missing) body.writeString(name);

    return new EvaWireDataWrapper(0, new BinaryReader(body.getBuffer()));
};

describe('CompetitionEntrySubmitResultMessageParser', () =>
{
    it('reads the missing furni and reports them as missing', () =>
    {
        const parser = new CompetitionEntrySubmitResultMessageParser();

        parser.flush();

        expect(parser.parse(packet([ 'chair', 'table', 'lamp' ], [ 'table', 'lamp' ]))).toBe(true);
        expect(parser.goalId).toBe(12);
        expect(parser.goalCode).toBe('room_comp');
        expect(parser.requiredFurnis).toEqual([ 'chair', 'table', 'lamp' ]);
        expect(parser.requiredFurnis.map(name => parser.isMissing(name))).toEqual([ false, true, true ]);
    });

    it('reports nothing missing when the server lists none', () =>
    {
        const parser = new CompetitionEntrySubmitResultMessageParser();

        parser.flush();

        expect(parser.parse(packet([ 'chair' ], []))).toBe(true);
        expect(parser.isMissing('chair')).toBe(false);
    });
});
