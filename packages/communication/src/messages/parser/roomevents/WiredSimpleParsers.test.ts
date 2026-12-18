import { IBinaryWriter } from '@octane/api';
import { BinaryReader, BinaryWriter } from '@octane/utils';
import { describe, expect, it } from 'vitest';
import { EvaWireDataWrapper } from '../../../codec/evawire/EvaWireDataWrapper';
import { GetWiredGroupsComposer } from '../../outgoing/roomevents/GetWiredGroupsComposer';
import { UserSettingsSoundComposer } from '../../outgoing/user/settings/UserSettingsSoundComposer';
import { RoomUnitChatParser } from '../room/unit/chat/RoomUnitChatParser';
import { UserSettingsParser } from '../user/data/UserSettingsParser';
import { WiredActionDefinition } from './WiredActionDefinition';
import { WiredDefinitionContextType } from './WiredDefinitionContext';
import { WiredGroupsParser } from './WiredGroupsParser';
import { WiredSamplePlayParser } from './WiredSamplePlayParser';

const wrapperOf = (body: IBinaryWriter) => new EvaWireDataWrapper(1, new BinaryReader(body.getBuffer() ?? new ArrayBuffer(0)));

/** An action definition up to its context block (code 82, no picks, no params). */
const writeActionHead = (writer: IBinaryWriter): IBinaryWriter =>
{
    writer.writeInt(0); // furni limit
    writer.writeInt(0); // furni picks
    writer.writeInt(0); // second furni picks
    writer.writeInt(19086); // spriteId
    writer.writeInt(5); // id
    writer.writeString('');
    writer.writeInt(0); // int params
    writer.writeInt(0); // variable ids
    writer.writeInt(0); // furni sources
    writer.writeInt(0); // user sources
    writer.writeInt(82); // code
    writer.writeInt(0); // delay
    writer.writeByte(0); // advanced mode
    writer.writeInt(0); // allowed furni sources
    writer.writeInt(0); // allowed user sources
    writer.writeInt(0); // default furni sources
    writer.writeInt(0); // default user sources
    writer.writeByte(0); // allow wall furni

    return writer;
};

describe('wired definition contexts 9, 12 and 13', () =>
{
    it('reads owned groups, the keyword trigger flag and the effect ids', () =>
    {
        const writer = writeActionHead(new BinaryWriter());

        writer.writeInt(3);
        writer.writeInt(WiredDefinitionContextType.OWNED_GROUPS);
        writer.writeInt(2);
        writer.writeInt(11).writeString('Alpha');
        writer.writeInt(12).writeString('Beta');
        writer.writeInt(WiredDefinitionContextType.SPEECH_VISIBILITY);
        writer.writeByte(1);
        writer.writeInt(WiredDefinitionContextType.USER_EFFECT_IDS);
        writer.writeInt(3);
        writer.writeInt(0).writeInt(4).writeInt(187);
        writer.writeInt(1); // default int params
        writer.writeInt(7);

        const definition = new WiredActionDefinition(wrapperOf(writer));

        expect(WiredDefinitionContextType.OWNED_GROUPS).toBe(9);
        expect(WiredDefinitionContextType.SPEECH_VISIBILITY).toBe(12);
        expect(WiredDefinitionContextType.USER_EFFECT_IDS).toBe(13);
        expect(definition.code).toBe(82);
        expect(definition.ownedGroups).toEqual([ { groupId: 11, name: 'Alpha' }, { groupId: 12, name: 'Beta' } ]);
        expect(definition.hasKeywordTrigger).toBe(true);
        expect(definition.userEffectIds).toEqual([ 0, 4, 187 ]);
        expect(definition.defaultIntParams).toEqual([ 7 ]);
    });

    it('reads an empty group list and a stack without a keyword trigger', () =>
    {
        const writer = writeActionHead(new BinaryWriter());

        writer.writeInt(2);
        writer.writeInt(WiredDefinitionContextType.OWNED_GROUPS);
        writer.writeInt(0);
        writer.writeInt(WiredDefinitionContextType.SPEECH_VISIBILITY);
        writer.writeByte(0);
        writer.writeInt(0); // default int params

        const definition = new WiredActionDefinition(wrapperOf(writer));

        expect(definition.ownedGroups).toEqual([]);
        expect(definition.hasKeywordTrigger).toBe(false);
        expect(definition.userEffectIds).toBeNull();
    });

    it('answers null for each when the box sends none', () =>
    {
        const writer = writeActionHead(new BinaryWriter());

        writer.writeInt(0); // no contexts
        writer.writeInt(0); // default int params

        const definition = new WiredActionDefinition(wrapperOf(writer));

        expect(definition.ownedGroups).toBeNull();
        expect(definition.hasKeywordTrigger).toBeNull();
        expect(definition.userEffectIds).toBeNull();
    });
});

describe('WiredSamplePlayParser', () =>
{
    it('reads the room id and the sample id', () =>
    {
        const parser = new WiredSamplePlayParser();

        expect(parser.parse(wrapperOf(new BinaryWriter().writeInt(42).writeInt(737)))).toBe(true);
        expect(parser.roomId).toBe(42);
        expect(parser.sampleId).toBe(737);

        parser.flush();

        expect(parser.roomId).toBe(-1);
        expect(parser.sampleId).toBe(0);
    });
});

describe('WiredGroupsParser and GetWiredGroupsComposer', () =>
{
    it('reads the groups in AIR layout', () =>
    {
        const writer = new BinaryWriter();

        writer.writeInt(2);
        writer.writeInt(5).writeString('Club').writeString('b01').writeString('ff0000').writeString('00ff00').writeByte(1).writeInt(9).writeByte(0);
        writer.writeInt(6).writeString('Other').writeString('b02').writeString('').writeString('').writeByte(0).writeInt(3).writeByte(1);

        const parser = new WiredGroupsParser();

        expect(parser.parse(wrapperOf(writer))).toBe(true);
        expect(parser.groups).toEqual([
            { groupId: 5, name: 'Club', badgeCode: 'b01', primaryColor: 'ff0000', secondaryColor: '00ff00', favourite: true, ownerId: 9, hasForum: false },
            { groupId: 6, name: 'Other', badgeCode: 'b02', primaryColor: '', secondaryColor: '', favourite: false, ownerId: 3, hasForum: true }
        ]);

        parser.flush();

        expect(parser.groups).toEqual([]);
    });

    it('sends no fields', () =>
    {
        expect(new GetWiredGroupsComposer().getMessageArray()).toEqual([]);
    });
});

/** The chat packet as Polaris writes it today, up to and with the hide-username flag. */
const chatPacket = (): IBinaryWriter =>
{
    const writer = new BinaryWriter();

    writer.writeInt(7).writeString('hello').writeInt(0).writeInt(34);
    writer.writeInt(0); // links
    writer.writeString('').writeInt(5);

    for(let i = 0; i < 6; i++) writer.writeString('');

    writer.writeString('icon-prefix-name');
    writer.writeInt(-1); // bubble width override
    writer.writeByte(0); // hide username

    return writer;
};

describe('RoomUnitChatParser speech indicator colour', () =>
{
    it('is -1 when the packet ends after the hide-username flag', () =>
    {
        const parser = new RoomUnitChatParser();

        expect(parser.parse(wrapperOf(chatPacket()))).toBe(true);
        expect(parser.message).toBe('hello');
        expect(parser.speechIndicatorColor).toBe(-1);
    });

    it('reads the colour as the last int', () =>
    {
        const parser = new RoomUnitChatParser();

        expect(parser.parse(wrapperOf(chatPacket().writeInt(3)))).toBe(true);
        expect(parser.hideUsername).toBe(false);
        expect(parser.speechIndicatorColor).toBe(3);

        parser.flush();

        expect(parser.speechIndicatorColor).toBe(-1);
    });

    it('leaves a tail of another length alone', () =>
    {
        const parser = new RoomUnitChatParser();

        expect(parser.parse(wrapperOf(chatPacket().writeInt(1).writeInt(2)))).toBe(true);
        expect(parser.speechIndicatorColor).toBe(-1);
    });
});

/** The settings packet as Polaris writes it today, ending with the wired menu preferences. */
const settingsPacket = (): IBinaryWriter =>
{
    const writer = new BinaryWriter();

    writer.writeInt(10).writeInt(20).writeInt(30);
    writer.writeByte(0).writeByte(0).writeByte(0);
    writer.writeInt(0).writeInt(0);
    writer.writeByte(1).writeByte(1).writeByte(1);
    writer.writeInt(80);
    writer.writeByte(0);
    writer.writeInt(0).writeInt(1).writeInt(1).writeInt(0);
    writer.writeByte(1);
    writer.writeString('1,1,0,0,illumina');

    return writer;
};

describe('UserSettingsParser WIRED volume', () =>
{
    it('is 100 when the server sends none', () =>
    {
        const parser = new UserSettingsParser();

        expect(parser.parse(wrapperOf(settingsPacket()))).toBe(true);
        expect(parser.volumeTrax).toBe(30);
        expect(parser.wiredMenuPreferences).toBe('1,1,0,0,illumina');
        expect(parser.volumeWired).toBe(100);
    });

    it('reads the volume after the wired menu preferences', () =>
    {
        const parser = new UserSettingsParser();

        expect(parser.parse(wrapperOf(settingsPacket().writeInt(35)))).toBe(true);
        expect(parser.volumeWired).toBe(35);

        parser.flush();

        expect(parser.volumeWired).toBe(100);
    });
});

describe('UserSettingsSoundComposer', () =>
{
    it('sends three volumes without a WIRED volume', () =>
    {
        expect(new UserSettingsSoundComposer(10, 20, 30).getMessageArray()).toEqual([ 10, 20, 30 ]);
    });

    it('sends the WIRED volume as the 4th int', () =>
    {
        expect(new UserSettingsSoundComposer(10, 20, 30, 0).getMessageArray()).toEqual([ 10, 20, 30, 0 ]);
        expect(new UserSettingsSoundComposer(10, 20, 30, 75).getMessageArray()).toEqual([ 10, 20, 30, 75 ]);
    });
});
