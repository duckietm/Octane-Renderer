import { IBinaryWriter } from '@octane/api';
import { BinaryReader, BinaryWriter } from '@octane/utils';
import { describe, expect, it } from 'vitest';
import { EvaWireDataWrapper } from '../../../codec/evawire/EvaWireDataWrapper';
import { OctaneMessages } from '../../../OctaneMessages';
import { IncomingHeader } from '../../incoming/IncomingHeader';
import { CinematicOperationsEvent } from '../../incoming/roomevents/CinematicOperationsEvent';
import { OutgoingHeader } from '../../outgoing/OutgoingHeader';
import { CinematicSpeechCompletedComposer, CinematicSpeechResult } from '../../outgoing/roomevents/CinematicSpeechCompletedComposer';
import { SkipCameraControlComposer } from '../../outgoing/roomevents/SkipCameraControlComposer';
import { CinematicOperationCode, CinematicOperationsParser } from './CinematicOperationsParser';

const wrapperOf = (body: IBinaryWriter) => new EvaWireDataWrapper(1, new BinaryReader(body.getBuffer() ?? new ArrayBuffer(0)));

const writeOperation = (writer: IBinaryWriter, code: number, params: number[], text: string | null = null): IBinaryWriter =>
{
    writer.writeInt(code).writeInt(params.length);

    for(const param of params) writer.writeInt(param);

    if(text !== null) writer.writeString(text);

    return writer;
};

const parse = (writer: IBinaryWriter) =>
{
    const parser = new CinematicOperationsParser();
    const wrapper = wrapperOf(writer);

    parser.flush();

    return { parser, result: parser.parse(wrapper), wrapper };
};

describe('CinematicOperationsParser', () =>
{
    it('reads every operation shape in order, the text only for a speech', () =>
    {
        const writer = new BinaryWriter().writeInt(55).writeInt(10);

        writeOperation(writer, CinematicOperationCode.CONTROL_USER_CAMERA, [ 1, 0, 1, 200, 800, 0, 1, 1, 0, 1 ]);
        writeOperation(writer, CinematicOperationCode.STOP_CAMERA_CONTROL, [ 800, 1 ]);
        writeOperation(writer, CinematicOperationCode.CAMERA_SHAKE, [ 1000, 8 ]);
        writeOperation(writer, CinematicOperationCode.MOVE_CAMERA, [ 800, 4, 3500, 7000, 1250, 100, 3 ]);
        writeOperation(writer, CinematicOperationCode.CAMERA_FOLLOWS_OBJECT, [ 10, 1234 ]);
        writeOperation(writer, CinematicOperationCode.ZOOM_CAMERA, [ 0, 1600 ]);
        writeOperation(writer, CinematicOperationCode.CAMERA_FX, [ 5, 0, 50, 1 ]);
        writeOperation(writer, CinematicOperationCode.DARKNESS, [ 0, 80, 3, 2, 1, 1, 100, -1 ]);
        writeOperation(writer, CinematicOperationCode.CINEMATIC_SPEECH, [ 100, 4, 4000, 1, -1, 77, 1 ], 'Hello <b>there</b>');
        writeOperation(writer, CinematicOperationCode.CLOSE_CINEMATIC_SPEECH, [ 100, 4 ]);

        const { parser, result, wrapper } = parse(writer);

        expect(result).toBe(true);
        expect(parser.roomId).toBe(55);
        expect(parser.operations).toEqual([
            { code: 76, params: [ 1, 0, 1, 200, 800, 0, 1, 1, 0, 1 ], text: '' },
            { code: 70, params: [ 800, 1 ], text: '' },
            { code: 71, params: [ 1000, 8 ], text: '' },
            { code: 72, params: [ 800, 4, 3500, 7000, 1250, 100, 3 ], text: '' },
            { code: 73, params: [ 10, 1234 ], text: '' },
            { code: 74, params: [ 0, 1600 ], text: '' },
            { code: 75, params: [ 5, 0, 50, 1 ], text: '' },
            { code: 79, params: [ 0, 80, 3, 2, 1, 1, 100, -1 ], text: '' },
            { code: 80, params: [ 100, 4, 4000, 1, -1, 77, 1 ], text: 'Hello <b>there</b>' },
            { code: 86, params: [ 100, 4 ], text: '' }
        ]);
        expect(wrapper.bytesAvailable).toBe(false);
    });

    it('does not read a string after an operation other than a speech', () =>
    {
        const writer = new BinaryWriter().writeInt(1).writeInt(2);

        writeOperation(writer, CinematicOperationCode.CLOSE_CINEMATIC_SPEECH, [ 10, 9 ]);
        writeOperation(writer, CinematicOperationCode.ZOOM_CAMERA, [ 400, 300 ]);

        const { parser, result, wrapper } = parse(writer);

        expect(result).toBe(true);
        expect(parser.operations.map(operation => operation.code)).toEqual([ 86, 74 ]);
        expect(parser.operations[1].params).toEqual([ 400, 300 ]);
        expect(wrapper.bytesAvailable).toBe(false);
    });

    it('reads an operation without params and an empty batch', () =>
    {
        const withEmpty = parse(writeOperation(new BinaryWriter().writeInt(3).writeInt(1), CinematicOperationCode.STOP_CAMERA_CONTROL, []));

        expect(withEmpty.result).toBe(true);
        expect(withEmpty.parser.operations).toEqual([ { code: 70, params: [], text: '' } ]);

        const empty = parse(new BinaryWriter().writeInt(3).writeInt(0));

        expect(empty.result).toBe(true);
        expect(empty.parser.operations).toEqual([]);
    });

    it('rejects a negative operation count', () =>
    {
        const { parser, result } = parse(new BinaryWriter().writeInt(3).writeInt(-1));

        expect(result).toBe(false);
        expect(parser.operations).toEqual([]);
    });

    it('rejects a negative param count and keeps no half-read batch', () =>
    {
        const writer = new BinaryWriter().writeInt(3).writeInt(2);

        writeOperation(writer, CinematicOperationCode.ZOOM_CAMERA, [ 0, 200 ]);
        writer.writeInt(CinematicOperationCode.CAMERA_SHAKE).writeInt(-4);

        const { parser, result } = parse(writer);

        expect(result).toBe(false);
        expect(parser.operations).toEqual([]);
    });

    it('forgets the previous batch on flush', () =>
    {
        const { parser } = parse(writeOperation(new BinaryWriter().writeInt(3).writeInt(1), CinematicOperationCode.ZOOM_CAMERA, [ 0, 200 ]));

        parser.flush();

        expect(parser.roomId).toBe(0);
        expect(parser.operations).toEqual([]);
    });

    it('is registered as the 848 event', () =>
    {
        expect(IncomingHeader.WIRED_CINEMATIC_OPERATIONS).toBe(848);
        expect(new OctaneMessages().events.get(848)).toBe(CinematicOperationsEvent);
    });
});

describe('cinematic composers', () =>
{
    it('writes room id, speech id and result for 1992', () =>
    {
        expect(OutgoingHeader.WIRED_CINEMATIC_SPEECH_COMPLETED).toBe(1992);
        expect(new CinematicSpeechCompletedComposer(55, 77, CinematicSpeechResult.NEXT).getMessageArray()).toEqual([ 55, 77, 0 ]);
        expect(new CinematicSpeechCompletedComposer(55, 78, CinematicSpeechResult.TIMEOUT).getMessageArray()).toEqual([ 55, 78, 1 ]);
        expect(new CinematicSpeechCompletedComposer(55, 79, CinematicSpeechResult.CANCEL).getMessageArray()).toEqual([ 55, 79, 2 ]);
    });

    it('throws after the speech composer is disposed', () =>
    {
        const composer = new CinematicSpeechCompletedComposer(1, 2, 0);

        composer.dispose();

        expect(() => composer.getMessageArray()).toThrow('CinematicSpeechCompletedComposer is disposed');
    });

    it('sends no fields for 628', () =>
    {
        expect(OutgoingHeader.WIRED_SKIP_CAMERA_CONTROL).toBe(628);
        expect(new SkipCameraControlComposer().getMessageArray()).toEqual([]);
    });

    it('registers both composers', () =>
    {
        const composers = new OctaneMessages().composers;

        expect(composers.get(1992)).toBe(CinematicSpeechCompletedComposer);
        expect(composers.get(628)).toBe(SkipCameraControlComposer);
    });
});
