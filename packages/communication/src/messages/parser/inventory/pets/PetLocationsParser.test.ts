import { describe, expect, it } from 'vitest';
import { PetLocationsParser } from './PetLocationsParser';
import { PetRetirementResultParser } from './PetRetirementResultParser';

const wrapper = (values: (number | string)[]) =>
{
    const queue = [ ...values ];

    return {
        readInt: () => queue.shift() as number,
        readString: () => queue.shift() as string
    } as never;
};

describe('pet location and retirement parsers', () =>
{
    it('reads each placed pet with its room', () =>
    {
        const parser = new PetLocationsParser();

        expect(parser.parse(wrapper([ 2, 7, 'Rex', 0, 3, 'FFFFFF', 55, 'Garden', 8, 'Tom', 1, 0, 'CCCCCC', 56, 'Hall' ]))).toBe(true);
        expect(parser.pets).toEqual([
            { petId: 7, name: 'Rex', typeId: 0, paletteId: 3, color: 'FFFFFF', roomId: 55, roomName: 'Garden' },
            { petId: 8, name: 'Tom', typeId: 1, paletteId: 0, color: 'CCCCCC', roomId: 56, roomName: 'Hall' }
        ]);
    });

    it('reads the retirement answer', () =>
    {
        const parser = new PetRetirementResultParser();

        parser.parse(wrapper([ 7, PetRetirementResultParser.NOT_ENOUGH_CREDITS ]));

        expect(parser.petId).toBe(7);
        expect(parser.result).toBe(3);
    });
});
