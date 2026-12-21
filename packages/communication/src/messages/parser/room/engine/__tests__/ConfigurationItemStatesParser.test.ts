import { IMessageDataWrapper } from '@octane/api';
import { describe, expect, it } from 'vitest';
import { ConfigurationItemStatesParser } from '../ConfigurationItemStatesParser';

const wrapperOf = (values: boolean[]): IMessageDataWrapper =>
{
    const queue = [ ...values ];

    return {
        readBoolean: () => queue.shift(),
        get bytesAvailable()
        {
            return queue.length > 0;
        }
    } as unknown as IMessageDataWrapper;
};

describe('ConfigurationItemStatesParser', () =>
{
    it('reads the camera flag after the dropped fifth flag', () =>
    {
        const parser = new ConfigurationItemStatesParser();

        parser.flush();
        expect(parser.parse(wrapperOf([ true, false, true, false, true, true ]))).toBe(true);

        expect(parser.isHanditemControlBlocked).toBe(true);
        expect(parser.chooserDisabled).toBe(false);
        expect(parser.freeFurniMovementsEnabled).toBe(true);
        expect(parser.invisibleFurni).toBe(false);
        expect(parser.cameraDisabled).toBe(true);
    });

    it('keeps the camera on when an older server sends only four flags', () =>
    {
        const parser = new ConfigurationItemStatesParser();

        parser.flush();
        expect(parser.parse(wrapperOf([ false, true, false, true ]))).toBe(true);

        expect(parser.chooserDisabled).toBe(true);
        expect(parser.invisibleFurni).toBe(true);
        expect(parser.cameraDisabled).toBe(false);
    });
});
