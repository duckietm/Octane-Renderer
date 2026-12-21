import { BinaryReader, BinaryWriter } from '@octane/utils';
import { describe, expect, it } from 'vitest';
import { RewardTracksMessageParser } from '../RewardTracksMessageParser';

class TestWrapper
{
    constructor(private reader: BinaryReader)
    {}
    readByte()
    {
        return this.reader.readByte();
    }
    readBytes(length: number)
    {
        return this.reader.readBytes(length);
    }
    readBoolean()
    {
        return this.reader.readByte() === 1;
    }
    readShort()
    {
        return this.reader.readShort();
    }
    readInt()
    {
        return this.reader.readInt();
    }
    readFloat()
    {
        return this.reader.readFloat();
    }
    readDouble()
    {
        return this.reader.readDouble();
    }
    readString()
    {
        const length = this.reader.readShort(); return this.reader.readBytes(length).toString();
    }
    header = 0;
    get bytesAvailable()
    {
        return this.reader.remaining() > 0;
    }
}

/** One track without a premium config: a task with one level and a prize worth 10 points. */
const writeTrack = (writer: BinaryWriter, id: string, points: number): void =>
{
    writer.writeString(id);
    writer.writeString('blue');
    writer.writeInt(points);
    writer.writeByte(0);
    writer.writeByte(0);
    writer.writeByte(0);
    writer.writeByte(0);
    writer.writeInt(1);
    writer.writeString('talk');
    writer.writeString('chat_with_someone');
    writer.writeString('');
    writer.writeInt(1);
    writer.writeByte(0);
    writer.writeInt(1);
    writer.writeInt(5);
    writer.writeInt(10);
    writer.writeByte(0);
    writer.writeInt(1);
    writer.writeString('p1');
    writer.writeInt(10);
    writer.writeShort(7);
    writer.writeString('badge');
    writer.writeString('ACH_1');
    writer.writeInt(1);
    writer.writeByte(0);
    writer.writeByte(1);
    writer.writeByte(0);
};

const parse = (writer: BinaryWriter) =>
{
    const parser = new RewardTracksMessageParser();
    const wrapper = new TestWrapper(new BinaryReader(writer.getBuffer()));

    parser.flush();

    expect(parser.parse(wrapper)).toBe(true);
    expect(wrapper.bytesAvailable).toBe(false);

    return parser;
};

describe('RewardTracksMessageParser', () =>
{
    it('reads a message that ends after the reload flag: no track is in its claim grace', () =>
    {
        const writer = new BinaryWriter();
        writer.writeByte(0);
        writer.writeInt(1);
        writeTrack(writer, 'season_1', 20);
        writer.writeByte(1);

        const parser = parse(writer);

        expect(parser.disabled).toBe(false);
        expect(parser.reload).toBe(true);
        expect(parser.tracks).toHaveLength(1);
        expect(parser.tracks[0].claimOnly).toBe(false);
        expect(parser.tracks[0].claimOnlyUntil).toBe(0);
    });

    it('marks the tracks listed after the reload flag with the time their claim grace ends', () =>
    {
        const writer = new BinaryWriter();
        writer.writeByte(0);
        writer.writeInt(2);
        writeTrack(writer, 'season_1', 20);
        writeTrack(writer, 'season_2', 0);
        writer.writeByte(0);
        writer.writeInt(2);
        writer.writeString('season_1');
        writer.writeInt(1_700_000_000);
        writer.writeString('gone');
        writer.writeInt(1_700_000_500);

        const parser = parse(writer);

        expect(parser.tracks.map(track => track.id)).toEqual([ 'season_1', 'season_2' ]);
        expect(parser.tracks[0].claimOnly).toBe(true);
        expect(parser.tracks[0].claimOnlyUntil).toBe(1_700_000_000);
        expect(parser.tracks[1].claimOnly).toBe(false);
    });
});

describe('RewardTrackData.clone', () =>
{
    it('copies the track with its own tasks and prizes and keeps the claim grace', () =>
    {
        const writer = new BinaryWriter();
        writer.writeByte(0);
        writer.writeInt(1);
        writeTrack(writer, 'season_1', 20);
        writer.writeByte(0);
        writer.writeInt(1);
        writer.writeString('season_1');
        writer.writeInt(1_700_000_000);

        const track = parse(writer).tracks[0];
        const copy = track.clone();

        expect(copy).not.toBe(track);
        expect(copy.id).toBe('season_1');
        expect(copy.claimOnlyUntil).toBe(1_700_000_000);
        expect(copy.claimablePrizeCount).toBe(1);

        copy.points = 5;
        copy.tasks[0].progressCount = 4;
        copy.markPrizeClaimed('p1');

        expect(copy.points).toBe(5);
        expect(copy.tasks[0].progressCount).toBe(4);
        expect(copy.prizes[0].claimed).toBe(true);

        expect(track.points).toBe(20);
        expect(track.tasks[0].progressCount).toBe(1);
        expect(track.prizes[0].claimed).toBe(false);
        expect(track.claimablePrizeCount).toBe(1);
        expect(track.tasks[0].levels).toBe(copy.tasks[0].levels);
    });
});
