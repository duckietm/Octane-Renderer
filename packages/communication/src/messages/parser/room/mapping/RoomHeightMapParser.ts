import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomHeightMapParser implements IMessageParser
{
    private _width: number = 0;
    private _height: number = 0;
    private _heights: number[] = [];

    /**
     * A tile of the stacking height map: -1 is no tile; otherwise the low 15 bits are the height x 256 and bit 15
     * (Habbo's room.stacking_blocked_mask_bit) marks a tile nothing may be stacked on. The value arrives as a
     * signed short, so a blocked tile is negative.
     */
    public static readonly STACKING_BLOCKED_BIT = 0x8000;

    public static decodeTileHeight(height: number): number
    {
        return (!RoomHeightMapParser.decodeIsRoomTile(height) ? -1 : ((height & (RoomHeightMapParser.STACKING_BLOCKED_BIT - 1)) / 0x0100));
    }

    public static decodeIsStackingBlocked(height: number): boolean
    {
        return !RoomHeightMapParser.decodeIsRoomTile(height) || !!(height & RoomHeightMapParser.STACKING_BLOCKED_BIT);
    }

    public static decodeIsRoomTile(height: number): boolean
    {
        return (height !== -1);
    }

    public getTileHeight(x: number, y: number): number
    {
        if((x < 0) || (x >= this._width) || (y < 0) || (y >= this._height)) return -1;

        return RoomHeightMapParser.decodeTileHeight(this._heights[((y * this._width) + x)]);
    }

    public getStackingBlocked(x: number, y: number): boolean
    {
        if((x < 0) || (x >= this._width) || (y < 0) || (y >= this._height)) return true;

        return RoomHeightMapParser.decodeIsStackingBlocked(this._heights[((y * this._width) + x)]);
    }

    public isRoomTile(x: number, y: number): boolean
    {
        if((x < 0) || (x >= this._width) || (y < 0) || (y >= this._height)) return false;

        return RoomHeightMapParser.decodeIsRoomTile(this._heights[((y * this._width) + x)]);
    }

    public flush(): boolean
    {
        this._width = 0;
        this._height = 0;
        this._heights = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._width = wrapper.readInt();
        const totalTiles = wrapper.readInt();

        // A width of 0 made the height Infinity and the room loop over it never ended; a count that is not whole
        // rows of the width has no height either.
        if(this._width <= 0 || totalTiles < 0 || (totalTiles % this._width) !== 0)
        {
            this._width = 0;
            this._height = 0;

            return false;
        }

        this._height = totalTiles / this._width;

        let i = 0;

        while(i < totalTiles)
        {
            this._heights[i] = wrapper.readShort();

            i++;
        }

        return true;
    }

    public get width(): number
    {
        return this._width;
    }

    public get height(): number
    {
        return this._height;
    }

    public get heights(): number[]
    {
        return this._heights;
    }
}
