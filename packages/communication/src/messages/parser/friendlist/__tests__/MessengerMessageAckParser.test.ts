import { IMessageDataWrapper } from '@octane/api';
import { describe, expect, it } from 'vitest';
import { MessengerMessageAckParser } from '../MessengerMessageAckParser';

const wrapperOf = (values: (number | string)[]): IMessageDataWrapper =>
{
    const queue = [ ...values ];

    return {
        readInt: () => queue.shift(),
        readString: () => queue.shift(),
        get bytesAvailable()
        {
            return (queue.length > 0);
        }
    } as unknown as IMessageDataWrapper;
};

describe('MessengerMessageAckParser', () =>
{
    it('reads what the word filter made of a console line', () =>
    {
        const parser = new MessengerMessageAckParser();

        parser.flush();
        expect(parser.parse(wrapperOf([ 0, 0, 0, 1700, 2, 'Test 1', 'Test 2' ]))).toBe(true);
        expect(parser.filteredForUserId).toBe(2);
        expect(parser.typedText).toBe('Test 1');
        expect(parser.filteredText).toBe('Test 2');
    });

    it('takes the confirmation of a server without the added fields', () =>
    {
        const parser = new MessengerMessageAckParser();

        parser.flush();
        expect(parser.parse(wrapperOf([ 5, 6, 7, 1700 ]))).toBe(true);
        expect(parser.confirmationId).toBe(5);
        expect(parser.messageId).toBe(7);
        expect(parser.filteredForUserId).toBe(0);
    });
});
