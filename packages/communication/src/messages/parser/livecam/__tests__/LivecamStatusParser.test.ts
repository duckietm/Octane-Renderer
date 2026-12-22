import { describe, expect, it } from 'vitest';
import { LivecamStatusParser } from '../LivecamStatusParser';

const wrapper = (values: (number | string)[]) =>
{
    const queue = [ ...values ];

    return {
        readInt: () => queue.shift() as number,
        readString: () => queue.shift() as string
    } as never;
};

describe('LivecamStatusParser', () =>
{
    it('reads the room on air', () =>
    {
        const parser = new LivecamStatusParser();

        expect(parser.parse(wrapper([ 42, 'Lobby', 'Owner', 17, 30, 5 ]))).toBe(true);
        expect(parser.roomId).toBe(42);
        expect(parser.roomName).toBe('Lobby');
        expect(parser.ownerName).toBe('Owner');
        expect(parser.secondsLeft).toBe(17);
        expect(parser.rotateSeconds).toBe(30);
        expect(parser.usersInRoom).toBe(5);

        parser.flush();
        expect(parser.roomId).toBe(0);
        expect(parser.roomName).toBe('');
    });

    it('reads nothing on air', () =>
    {
        const parser = new LivecamStatusParser();

        parser.parse(wrapper([ 0, '', '', 0, 30, 0 ]));

        expect(parser.roomId).toBe(0);
        expect(parser.rotateSeconds).toBe(30);
    });
});
