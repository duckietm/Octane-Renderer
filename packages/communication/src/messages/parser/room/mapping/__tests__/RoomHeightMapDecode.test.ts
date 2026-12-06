import { describe, expect, it } from 'vitest';
import { RoomHeightMapParser } from '../RoomHeightMapParser';

/** Signed 16-bit, as BinaryReader.readShort hands the value over. */
const short = (value: number) => ((value << 16) >> 16);

describe('the stacking height map tile code', () =>
{
    it('reads -1 as no tile', () =>
    {
        expect(RoomHeightMapParser.decodeIsRoomTile(-1)).toBe(false);
        expect(RoomHeightMapParser.decodeTileHeight(-1)).toBe(-1);
    });

    it('reads heights above 64, up to the 80 a stack may reach', () =>
    {
        const code = short(80 * 256);

        expect(RoomHeightMapParser.decodeIsRoomTile(code)).toBe(true);
        expect(RoomHeightMapParser.decodeTileHeight(code)).toBe(80);
        expect(RoomHeightMapParser.decodeIsStackingBlocked(code)).toBe(false);
        expect(RoomHeightMapParser.decodeTileHeight(short(Math.trunc(65.5 * 256)))).toBe(65.5);
    });

    it('reads bit 15 as a tile nothing may be stacked on', () =>
    {
        const blockedFloor = short(0x8000);
        const blockedHigh = short(0x8000 | (12 * 256));

        expect(RoomHeightMapParser.decodeIsRoomTile(blockedFloor)).toBe(true);
        expect(RoomHeightMapParser.decodeIsStackingBlocked(blockedFloor)).toBe(true);
        expect(RoomHeightMapParser.decodeTileHeight(blockedFloor)).toBe(0);
        expect(RoomHeightMapParser.decodeTileHeight(blockedHigh)).toBe(12);
    });
});
