import { IBinaryWriter } from '@octane/api';
import { BinaryReader, BinaryWriter } from '@octane/utils';
import { describe, expect, it } from 'vitest';
import { Short } from '../../../codec/Short';
import { EvaWireDataWrapper } from '../../../codec/evawire/EvaWireDataWrapper';
import { WiredUICloseComposer } from '../../outgoing/roomevents/WiredUICloseComposer';
import { WiredUIGetConfigurationComposer } from '../../outgoing/roomevents/WiredUIGetConfigurationComposer';
import { WiredUIInputComposer } from '../../outgoing/roomevents/WiredUIInputComposer';
import { WiredUIUpdateConfigurationComposer } from '../../outgoing/roomevents/WiredUIUpdateConfigurationComposer';
import { WiredActionDefinition } from './WiredActionDefinition';
import { WiredDefinitionContextType } from './WiredDefinitionContext';
import { WiredEnvironmentParser } from './WiredEnvironmentParser';
import { TriggerDefinition } from './TriggerDefinition';
import { WiredUIData, WiredUIMessageValue, WiredUIType } from './WiredUIData';
import { WiredUIDataParser } from './WiredUIDataParser';
import { WiredUIFurniIdParser } from './WiredUIFurniIdParser';
import { WiredUIInputResultParser } from './WiredUIInputResultParser';
import { WiredUIUpdateResultParser } from './WiredUIUpdateResultParser';

const wrapperOf = (body: IBinaryWriter) => new EvaWireDataWrapper(1, new BinaryReader(body.getBuffer() ?? new ArrayBuffer(0)));

/** Writes a composer array the way EvaWireFormat encodes it. */
const encode = (values: WiredUIMessageValue[]): IBinaryWriter =>
{
    const writer = new BinaryWriter();

    for(const value of values)
    {
        if(value instanceof Short) writer.writeShort(value.value);
        else if(typeof value === 'number') writer.writeInt(value);
        else if(typeof value === 'boolean') writer.writeByte(value ? 1 : 0);
        else writer.writeString(value);
    }

    return writer;
};

/** A composer array with each Short shown as `{ short: n }`, so arrays compare by value. */
const plain = (values: WiredUIMessageValue[]) => values.map(value => ((value instanceof Short) ? { short: value.value } : value));

const header = (writer: IBinaryWriter, furniId: number, type: number, group: string, title: string): IBinaryWriter =>
    writer.writeInt(furniId).writeShort(type).writeString(group).writeString(title);

const parseData = (writer: IBinaryWriter): WiredUIData =>
{
    const parser = new WiredUIDataParser();

    parser.flush();
    expect(parser.parse(wrapperOf(writer))).toBe(true);

    const data = parser.data;

    if(data === null) throw new Error('no data parsed');

    return data;
};

describe('WiredUIDataParser', () =>
{
    it('reads a notification (type 0)', () =>
    {
        const data = parseData(header(new BinaryWriter(), 10, 0, 'grp', 'Hi').writeString('Body').writeString('OK'));

        expect(data.furniId).toBe(10);
        expect(data.type).toBe(WiredUIType.NOTIFICATION);
        expect(data.windowGroup).toBe('grp');
        expect(data.title).toBe('Hi');
        expect(data.body).toBe('Body');
        expect(data.primaryLabel).toBe('OK');
        expect(data.hasSecondary).toBe(false);
        expect(data.secondaryLabel).toBe('');
        expect(data.inputPrefix).toBe('notification');
    });

    it('reads a warning (type 1) with and without its second button', () =>
    {
        const withSecond = parseData(header(new BinaryWriter(), 11, 1, '', 'W').writeString('B').writeString('Yes').writeByte(1).writeString('No'));

        expect(withSecond.type).toBe(WiredUIType.WARNING);
        expect(withSecond.hasSecondary).toBe(true);
        expect(withSecond.secondaryLabel).toBe('No');

        const without = parseData(header(new BinaryWriter(), 11, 1, '', 'W').writeString('B').writeString('Yes').writeByte(0));

        expect(without.hasSecondary).toBe(false);
        expect(without.secondaryLabel).toBe('');
        expect(without.primaryLabel).toBe('Yes');
    });

    it('reads a confirmation (type 2), which always has two buttons', () =>
    {
        const data = parseData(header(new BinaryWriter(), 12, 2, 'g', 'C').writeString('Sure?').writeString('Yes').writeString('No'));

        expect(data.type).toBe(WiredUIType.CONFIRMATION);
        expect(data.body).toBe('Sure?');
        expect(data.primaryLabel).toBe('Yes');
        expect(data.secondaryLabel).toBe('No');
        expect(data.hasSecondary).toBe(true);
        expect(data.inputPrefix).toBe('confirmation');
    });

    it('reads a keyboard (type 3)', () =>
    {
        const writer = header(new BinaryWriter(), 13, 3, 'keys', '').writeInt(2).writeInt(65).writeInt(32).writeByte(0).writeByte(1);
        const data = parseData(writer);

        expect(data.type).toBe(WiredUIType.KEYBOARD);
        expect(data.keys).toEqual([ 65, 32 ]);
        expect(data.bindWasd).toBe(false);
        expect(data.repeatTrigger).toBe(true);
    });

    it('reads cutscene options (type 5) and names their inputs', () =>
    {
        const writer = header(new BinaryWriter(), 14, 5, '', 'Pick').writeString('intro').writeInt(2)
            .writeString('left').writeString('Go left')
            .writeString('').writeString('Stay');
        const data = parseData(writer);

        expect(data.type).toBe(WiredUIType.CUTSCENE);
        expect(data.identifier).toBe('intro');
        expect(data.options).toEqual([ { id: 'left', text: 'Go left' }, { id: '', text: 'Stay' } ]);
        expect(data.inputPrefix).toBe('cutscene.intro');
        expect(data.optionInputName(0)).toBe('left');
        expect(data.optionInputName(1)).toBe('2');
    });

    it('reads only the header of an unsupported type and keeps the defaults', () =>
    {
        const parser = new WiredUIDataParser();

        parser.flush();
        expect(parser.isSupported).toBe(false);
        expect(parser.parse(wrapperOf(header(new BinaryWriter(), 15, 4, '', 'x')))).toBe(true);
        expect(parser.isSupported).toBe(false);
        expect(parser.data?.keys).toEqual([ 37, 38, 39, 40, 32 ]);
        expect(parser.data?.bindWasd).toBe(true);
        expect(WiredUIData.isSupportedType(5)).toBe(true);
        expect(WiredUIData.isSupportedType(4)).toBe(false);
    });
});

describe('Wired UI small parsers', () =>
{
    it('reads the furni id of open configuration and close', () =>
    {
        const parser = new WiredUIFurniIdParser();

        parser.flush();
        expect(parser.parse(wrapperOf(new BinaryWriter().writeInt(77)))).toBe(true);
        expect(parser.furniId).toBe(77);
    });

    it('reads the update result', () =>
    {
        const parser = new WiredUIUpdateResultParser();

        parser.flush();
        parser.parse(wrapperOf(new BinaryWriter().writeInt(5).writeInt(8)));
        expect(parser.furniId).toBe(5);
        expect(parser.errorCode).toBe(8);
        expect(parser.success).toBe(false);
    });

    it('reads the input result', () =>
    {
        const parser = new WiredUIInputResultParser();

        parser.flush();
        parser.parse(wrapperOf(new BinaryWriter().writeInt(5).writeInt(3).writeString('primary').writeInt(0).writeString('v')));
        expect(parser.furniId).toBe(5);
        expect(parser.requestId).toBe(3);
        expect(parser.inputName).toBe('primary');
        expect(parser.result).toBe(WiredUIInputResultParser.RESULT_ACCEPTED);
        expect(parser.value).toBe('v');
        expect(parser.accepted).toBe(true);
    });
});

describe('Wired UI composers', () =>
{
    const make = (type: number): WiredUIData =>
    {
        const data = new WiredUIData();

        data.furniId = 9;
        data.type = type;
        data.windowGroup = 'g';
        data.title = 'T';
        data.body = 'B';
        data.primaryLabel = 'P';
        data.secondaryLabel = 'S';

        return data;
    };

    it('writes each window type in the wire layout, type as a short', () =>
    {
        const warning = make(WiredUIType.WARNING);

        warning.hasSecondary = true;

        const keyboard = make(WiredUIType.KEYBOARD);

        keyboard.keys = [ 87, 32 ];
        keyboard.bindWasd = false;

        const cutscene = make(WiredUIType.CUTSCENE);

        cutscene.identifier = 'intro';
        cutscene.options = [ { id: 'a', text: 'A' }, { id: '', text: 'B' } ];

        const array = (data: WiredUIData) => plain(new WiredUIUpdateConfigurationComposer(data).getMessageArray());

        expect(array(make(WiredUIType.NOTIFICATION))).toEqual([ 9, { short: 0 }, 'g', 'T', 'B', 'P' ]);
        expect(array(make(WiredUIType.WARNING))).toEqual([ 9, { short: 1 }, 'g', 'T', 'B', 'P', false ]);
        expect(array(warning)).toEqual([ 9, { short: 1 }, 'g', 'T', 'B', 'P', true, 'S' ]);
        expect(array(make(WiredUIType.CONFIRMATION))).toEqual([ 9, { short: 2 }, 'g', 'T', 'B', 'P', 'S' ]);
        expect(array(keyboard)).toEqual([ 9, { short: 3 }, 'g', 'T', 2, 87, 32, false, true ]);
        expect(array(cutscene)).toEqual([ 9, { short: 5 }, 'g', 'T', 'intro', 2, 'a', 'A', '', 'B' ]);
    });

    it('reads back what it writes', () =>
    {
        const cutscene = make(WiredUIType.CUTSCENE);

        cutscene.identifier = 'end';
        cutscene.options = [ { id: 'x', text: 'X' } ];

        const read = parseData(encode(cutscene.toMessageArray()));

        expect(read.furniId).toBe(9);
        expect(read.type).toBe(WiredUIType.CUTSCENE);
        expect(read.identifier).toBe('end');
        expect(read.options).toEqual([ { id: 'x', text: 'X' } ]);
    });

    it('writes the request, input and close arrays', () =>
    {
        expect(new WiredUIGetConfigurationComposer(4).getMessageArray()).toEqual([ 4 ]);
        expect(new WiredUIInputComposer(4, 12, 'key_65', '1').getMessageArray()).toEqual([ 4, 12, 'key_65', '1' ]);
        expect(new WiredUICloseComposer(4).getMessageArray()).toEqual([ 4 ]);
    });

    it('throws once disposed', () =>
    {
        const composer = new WiredUIInputComposer(1, 1, 'close', '');

        composer.dispose();
        expect(() => composer.getMessageArray()).toThrow('WiredUIInputComposer is disposed');
    });
});

describe('WiredEnvironmentParser Wired UI tail', () =>
{
    const parse = (writer: IBinaryWriter) =>
    {
        const parser = new WiredEnvironmentParser();

        parser.flush();
        expect(parser.parse(wrapperOf(writer))).toBe(true);

        return parser;
    };

    it('defaults when the packet ends after the click flag', () =>
    {
        const parser = parse(new BinaryWriter().writeByte(1));

        expect(parser.hasClickUserWired).toBe(true);
        expect(parser.enabledAchievements).toEqual([]);
        expect(parser.listenedUIInputs).toEqual([]);
        expect(parser.hasCustomInputUI).toBe(false);
    });

    it('defaults when the packet ends after the achievements', () =>
    {
        const parser = parse(new BinaryWriter().writeByte(0).writeInt(1).writeString('ACH_1'));

        expect(parser.enabledAchievements).toEqual([ 'ACH_1' ]);
        expect(parser.listenedUIInputs).toEqual([]);
        expect(parser.hasCustomInputUI).toBe(false);
    });

    it('reads the listened inputs and the custom input flag', () =>
    {
        const writer = new BinaryWriter().writeByte(0).writeInt(0)
            .writeInt(2).writeString('notification.primary').writeString('keyboard.key_65')
            .writeByte(1);
        const parser = parse(writer);

        expect(parser.enabledAchievements).toEqual([]);
        expect(parser.listenedUIInputs).toEqual([ 'notification.primary', 'keyboard.key_65' ]);
        expect(parser.hasCustomInputUI).toBe(true);
    });
});

describe('wired definition context type 10', () =>
{
    const writeBase = (writer: IBinaryWriter) =>
    {
        writer.writeInt(0); // furni limit
        writer.writeInt(0); // furni picks
        writer.writeInt(0); // second furni picks
        writer.writeInt(19098); // spriteId
        writer.writeInt(5); // id
        writer.writeString('');
        writer.writeInt(0); // int params
        writer.writeInt(0); // variable ids
        writer.writeInt(0); // furni sources
        writer.writeInt(0); // user sources
        writer.writeInt(33); // code
    };
    const writeTail = (writer: IBinaryWriter) =>
    {
        writer.writeByte(0); // advanced mode
        writer.writeInt(0); // allowed furni sources
        writer.writeInt(0); // allowed user sources
        writer.writeInt(0); // default furni sources
        writer.writeInt(0); // default user sources
        writer.writeByte(0); // allow wall furni
    };

    it('reads the UI input options of a trigger', () =>
    {
        const writer = new BinaryWriter();

        writeBase(writer);
        writeTail(writer);
        writer.writeInt(1);
        writer.writeInt(WiredDefinitionContextType.UI_INPUT_OPTIONS);
        writer.writeInt(2);
        writer.writeString('notification.primary');
        writer.writeString('cutscene.intro.left');
        writer.writeInt(0); // default int params

        const definition = new TriggerDefinition(wrapperOf(writer));

        expect(definition.code).toBe(33);
        expect(definition.uiInputOptions).toEqual([ 'notification.primary', 'cutscene.intro.left' ]);
    });

    it('is null when the box sends no such context', () =>
    {
        const writer = new BinaryWriter();

        writeBase(writer);
        writer.writeInt(0); // delay
        writeTail(writer);
        writer.writeInt(0); // no contexts
        writer.writeInt(0); // default int params

        expect(new WiredActionDefinition(wrapperOf(writer)).uiInputOptions).toBeNull();
    });
});
