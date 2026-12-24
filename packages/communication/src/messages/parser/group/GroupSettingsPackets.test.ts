import { IBinaryWriter } from '@octane/api';
import { BinaryReader, BinaryWriter } from '@octane/utils';
import { describe, expect, it } from 'vitest';
import { EvaWireDataWrapper } from '../../../codec/evawire/EvaWireDataWrapper';
import { GroupSavePreferencesComposer } from '../../outgoing/group/GroupSavePreferencesComposer';
import { GroupInformationParser } from './GroupInformationParser';
import { GroupSettingsParser } from './GroupSettingsParser';

const wrapperOf = (body: IBinaryWriter) => new EvaWireDataWrapper(1, new BinaryReader(body.getBuffer() ?? new ArrayBuffer(0)));

const information = () => new BinaryWriter()
    .writeInt(12).writeByte(1).writeInt(2).writeString('Builders').writeString('We build').writeString('b05').writeInt(300).writeString('Lobby')
    .writeInt(1).writeInt(7).writeByte(0).writeString('24-12-2026').writeByte(0).writeByte(1).writeString('Ada').writeByte(0).writeByte(1).writeInt(0).writeByte(1);

const settings = () => new BinaryWriter()
    .writeInt(1).writeInt(300).writeString('Lobby').writeByte(0).writeByte(1).writeInt(12).writeString('Builders').writeString('We build').writeInt(300)
    .writeInt(1).writeInt(2).writeInt(2).writeInt(0).writeByte(0).writeString('').writeInt(0).writeString('b05').writeInt(7).writeByte(1);

describe('the invitation fields of a group', () =>
{
    it('reads the member maximum and who may invite', () =>
    {
        const parser = new GroupInformationParser();

        parser.parse(wrapperOf(information().writeInt(50000).writeByte(1)));

        expect(parser.hasForum).toBe(true);
        expect(parser.maxMembers).toBe(50000);
        expect(parser.ownerOnlyInvitations).toBe(true);

        parser.flush();
        expect(parser.maxMembers).toBe(0);
        expect(parser.ownerOnlyInvitations).toBe(false);
    });

    it('reads the information of a server without them', () =>
    {
        const parser = new GroupInformationParser();

        expect(parser.parse(wrapperOf(information()))).toBe(true);
        expect(parser.hasForum).toBe(true);
        expect(parser.ownerOnlyInvitations).toBe(false);
    });

    it('reads the setting of the manager, when it is there', () =>
    {
        const parser = new GroupSettingsParser();

        parser.parse(wrapperOf(settings().writeByte(1)));
        expect(parser.hasForum).toBe(true);
        expect(parser.allowPrivateInvitations).toBe(true);

        parser.flush();
        expect(parser.parse(wrapperOf(settings()))).toBe(true);
        expect(parser.allowPrivateInvitations).toBe(false);
    });

    it('saves the setting after the forum', () =>
    {
        expect(new GroupSavePreferencesComposer(12, 2, 0, true, true).getMessageArray()).toEqual([ 12, 2, 0, true, true ]);
        expect(new GroupSavePreferencesComposer(12, 0, 1, false).getMessageArray()).toEqual([ 12, 0, 1, false, false ]);
    });
});
