import { describe, expect, it } from 'vitest';
import { HighScoreDataType } from './HighScoreDataType';
import { VoteDataType } from './VoteDataType';

const fakeModel = () =>
{
    const values = new Map<string, unknown>();

    return {
        getValue: <T>(key: string) => values.get(key) as T,
        setValue: (key: string, value: unknown) => values.set(key, value)
    } as never;
};

const wrapperOf = (...values: unknown[]) =>
{
    const queue = [ ...values ];

    return { readString: () => queue.shift(), readInt: () => queue.shift(), get bytesAvailable()
    {
        return queue.length > 0;
    } } as never;
};

describe('stuff data rebuilt from the room object model', () =>
{
    // A vote counter whose library loads after the room is rebuilt from its model: it came back as 0.
    it('keeps the state and result of a vote counter', () =>
    {
        const vote = new VoteDataType();
        const model = fakeModel();

        vote.parseWrapper(wrapperOf('1', 17));
        vote.writeRoomObjectModel(model);

        const rebuilt = new VoteDataType();

        rebuilt.initializeFromRoomObjectModel(model);

        expect(rebuilt.result).toBe(17);
        expect(rebuilt.getLegacyString()).toBe('1');
    });

    it('keeps the state of a high score board', () =>
    {
        const board = new HighScoreDataType();
        const model = fakeModel();

        board.parseWrapper(wrapperOf('2', 0, 1, 0));
        board.writeRoomObjectModel(model);

        const rebuilt = new HighScoreDataType();

        rebuilt.initializeFromRoomObjectModel(model);

        expect(rebuilt.getLegacyString()).toBe('2');
    });
});
