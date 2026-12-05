import { describe, expect, it } from 'vitest';
import { FurniRoomPickedUpParser } from './FurniRoomPickedUpParser';
import { FurniRoomsParser } from './FurniRoomsParser';

const wrapper = (values: (number | string)[]) =>
{
    const queue = [ ...values ];

    return {
        readInt: () => queue.shift() as number,
        readString: () => queue.shift() as string
    } as never;
};

describe('furni by room parsers', () =>
{
    it('reads each room with its owner and furni count', () =>
    {
        const parser = new FurniRoomsParser();

        parser.parse(wrapper([ 2, 5, 'Lobby', 'Ann', 40, 9, 'Cafe', '', 3 ]));

        expect(parser.rooms).toEqual([
            { roomId: 5, roomName: 'Lobby', ownerName: 'Ann', furniCount: 40 },
            { roomId: 9, roomName: 'Cafe', ownerName: '', furniCount: 3 }
        ]);
    });

    it('reads the pick up answer', () =>
    {
        const parser = new FurniRoomPickedUpParser();

        parser.parse(wrapper([ 5, FurniRoomPickedUpParser.OK, 40 ]));

        expect([ parser.roomId, parser.result, parser.count ]).toEqual([ 5, 0, 40 ]);
    });
});
