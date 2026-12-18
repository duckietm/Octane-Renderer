import { IBinaryWriter } from '@octane/api';
import { BinaryReader, BinaryWriter } from '@octane/utils';
import { describe, expect, it } from 'vitest';
import { EvaWireDataWrapper } from '../../../codec/evawire/EvaWireDataWrapper';
import { IncomingHeader } from '../../incoming/IncomingHeader';
import { OutgoingHeader } from '../../outgoing/OutgoingHeader';
import { ClickFurniMessageComposer } from '../../outgoing/room/engine/ClickFurniMessageComposer';
import { WiredContextMenuClickComposer } from '../../outgoing/roomevents/WiredContextMenuClickComposer';
import { TriggerDefinition } from './TriggerDefinition';
import { WiredActionDefinition } from './WiredActionDefinition';
import { WiredClickUserResponseParser } from './WiredClickUserResponseParser';
import { readWiredContextMenuItems, WiredContextMenuItem } from './WiredContextMenuItem';
import { WiredDefinitionContextType } from './WiredDefinitionContext';
import { WiredEnvironmentParser } from './WiredEnvironmentParser';
import { WiredFurniContextMenuParser } from './WiredFurniContextMenuParser';

const wrapperOf = (body: IBinaryWriter) => new EvaWireDataWrapper(1, new BinaryReader(body.getBuffer() ?? new ArrayBuffer(0)));

const plainItems = (items: WiredContextMenuItem[]) => items.map(item => ({ id: item.id, text: item.text, enabled: item.enabled }));

const writeItems = (writer: IBinaryWriter): IBinaryWriter =>
{
    writer.writeInt(2);
    writer.writeInt(301).writeString('Open the door').writeByte(1);
    writer.writeInt(302).writeString('Locked').writeByte(0);

    return writer;
};

describe('wired context menu item list', () =>
{
    it('reads every item and leaves nothing behind', () =>
    {
        const wrapper = wrapperOf(writeItems(new BinaryWriter()));
        const items = readWiredContextMenuItems(wrapper);

        expect(plainItems(items)).toEqual([
            { id: 301, text: 'Open the door', enabled: true },
            { id: 302, text: 'Locked', enabled: false }
        ]);
        expect(wrapper.bytesAvailable).toBe(false);
    });

    it('reads an empty list', () =>
    {
        expect(readWiredContextMenuItems(wrapperOf(new BinaryWriter().writeInt(0)))).toEqual([]);
    });
});

describe('WiredClickUserResponseParser', () =>
{
    const parse = (writer: IBinaryWriter) =>
    {
        const parser = new WiredClickUserResponseParser();

        parser.flush();
        expect(parser.parse(wrapperOf(writer))).toBe(true);

        return parser;
    };

    it('has no items when the packet ends after the open menu flag', () =>
    {
        const parser = parse(new BinaryWriter().writeInt(7).writeByte(1));

        expect(parser.index).toBe(7);
        expect(parser.openMenu).toBe(true);
        expect(parser.items).toEqual([]);
    });

    it('reads the item list tail', () =>
    {
        const parser = parse(writeItems(new BinaryWriter().writeInt(4).writeByte(0)));

        expect(parser.index).toBe(4);
        expect(parser.openMenu).toBe(false);
        expect(plainItems(parser.items)).toEqual([
            { id: 301, text: 'Open the door', enabled: true },
            { id: 302, text: 'Locked', enabled: false }
        ]);
    });

    it('clears the items of an earlier packet', () =>
    {
        const parser = new WiredClickUserResponseParser();

        parser.parse(wrapperOf(writeItems(new BinaryWriter().writeInt(4).writeByte(1))));
        expect(parser.items).toHaveLength(2);

        parser.parse(wrapperOf(new BinaryWriter().writeInt(5).writeByte(1)));
        expect(parser.items).toEqual([]);

        parser.parse(wrapperOf(writeItems(new BinaryWriter().writeInt(4).writeByte(1))));
        parser.flush();
        expect(parser.items).toEqual([]);
        expect(parser.index).toBe(0);
    });
});

describe('WiredFurniContextMenuParser', () =>
{
    it('is registered as 3571', () =>
    {
        expect(IncomingHeader.WIRED_FURNI_CONTEXT_MENU).toBe(3571);
    });

    it('reads a floor furni id and its items', () =>
    {
        const parser = new WiredFurniContextMenuParser();

        parser.flush();
        expect(parser.parse(wrapperOf(writeItems(new BinaryWriter().writeInt(88))))).toBe(true);
        expect(parser.id).toBe(88);
        expect(plainItems(parser.items)).toEqual([
            { id: 301, text: 'Open the door', enabled: true },
            { id: 302, text: 'Locked', enabled: false }
        ]);
    });

    it('keeps the negative id of a wall furni and reads an empty list', () =>
    {
        const parser = new WiredFurniContextMenuParser();

        expect(parser.parse(wrapperOf(new BinaryWriter().writeInt(-42).writeInt(0)))).toBe(true);
        expect(parser.id).toBe(-42);
        expect(parser.items).toEqual([]);
    });
});

describe('wired context menu composers', () =>
{
    it('writes the click as isUnit, target, itemId on 1390', () =>
    {
        expect(OutgoingHeader.WIRED_CONTEXT_MENU_CLICK).toBe(1390);
        expect(new WiredContextMenuClickComposer(true, 3, 301).getMessageArray()).toEqual([ true, 3, 301 ]);
        expect(new WiredContextMenuClickComposer(false, -42, 302).getMessageArray()).toEqual([ false, -42, 302 ]);
    });

    it('throws once disposed', () =>
    {
        const composer = new WiredContextMenuClickComposer(true, 1, 1);

        composer.dispose();
        expect(() => composer.getMessageArray()).toThrow('WiredContextMenuClickComposer is disposed');
    });

    it('writes the furni click as furni id and a second int on 6002', () =>
    {
        expect(OutgoingHeader.CLICK_FURNI).toBe(6002);
        expect(new ClickFurniMessageComposer(88, 0).getMessageArray()).toEqual([ 88, 0 ]);
        expect(new ClickFurniMessageComposer(-42, 0).getMessageArray()).toEqual([ -42, 0 ]);
    });
});

describe('WiredEnvironmentParser furni context menu flag', () =>
{
    const parse = (writer: IBinaryWriter) =>
    {
        const parser = new WiredEnvironmentParser();

        parser.flush();
        expect(parser.parse(wrapperOf(writer))).toBe(true);

        return parser;
    };

    it('is false when the packet ends after the custom input flag', () =>
    {
        const parser = parse(new BinaryWriter().writeByte(1).writeInt(0).writeInt(0).writeByte(1));

        expect(parser.hasCustomInputUI).toBe(true);
        expect(parser.hasFurniContextMenu).toBe(false);
    });

    it('is false when the packet ends after the click flag', () =>
    {
        expect(parse(new BinaryWriter().writeByte(1)).hasFurniContextMenu).toBe(false);
    });

    it('reads the trailing flag', () =>
    {
        const parser = parse(new BinaryWriter().writeByte(0).writeInt(0).writeInt(0).writeByte(0).writeByte(1));

        expect(parser.hasClickUserWired).toBe(false);
        expect(parser.hasCustomInputUI).toBe(false);
        expect(parser.hasFurniContextMenu).toBe(true);
    });
});

describe('wired definition context type 11', () =>
{
    const writeBase = (writer: IBinaryWriter, code: number) =>
    {
        writer.writeInt(0); // furni limit
        writer.writeInt(0); // furni picks
        writer.writeInt(0); // second furni picks
        writer.writeInt(19105); // spriteId
        writer.writeInt(5); // id
        writer.writeString('');
        writer.writeInt(1); // int params
        writer.writeInt(1); // menu type: user
        writer.writeInt(0); // variable ids
        writer.writeInt(0); // furni sources
        writer.writeInt(0); // user sources
        writer.writeInt(code);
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

    it('reads the context menu options of the click context menu trigger', () =>
    {
        const writer = new BinaryWriter();

        writeBase(writer, 35);
        writeTail(writer);
        writer.writeInt(1);
        writer.writeInt(WiredDefinitionContextType.CONTEXT_MENU_OPTIONS);
        writer.writeInt(2);
        writer.writeInt(301).writeString('open_door').writeByte(1);
        writer.writeInt(302).writeString('inspect').writeByte(0);
        writer.writeInt(0); // default int params

        const definition = new TriggerDefinition(wrapperOf(writer));

        expect(WiredDefinitionContextType.CONTEXT_MENU_OPTIONS).toBe(11);
        expect(definition.code).toBe(35);
        expect(definition.intData).toEqual([ 1 ]);
        expect(definition.contextMenuOptions).toEqual([
            { id: 301, buttonId: 'open_door', userMenu: true },
            { id: 302, buttonId: 'inspect', userMenu: false }
        ]);
    });

    it('reads an empty option list', () =>
    {
        const writer = new BinaryWriter();

        writeBase(writer, 35);
        writeTail(writer);
        writer.writeInt(1);
        writer.writeInt(WiredDefinitionContextType.CONTEXT_MENU_OPTIONS);
        writer.writeInt(0);
        writer.writeInt(0); // default int params

        expect(new TriggerDefinition(wrapperOf(writer)).contextMenuOptions).toEqual([]);
    });

    it('is null when the box sends no such context', () =>
    {
        const writer = new BinaryWriter();

        writeBase(writer, 82);
        writer.writeInt(0); // delay
        writeTail(writer);
        writer.writeInt(0); // no contexts
        writer.writeInt(0); // default int params

        expect(new WiredActionDefinition(wrapperOf(writer)).contextMenuOptions).toBeNull();
    });
});
