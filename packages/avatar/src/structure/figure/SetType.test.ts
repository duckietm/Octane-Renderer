import { describe, expect, it } from 'vitest';
import { FigurePartSet } from './FigurePartSet';
import { SetType } from './SetType';

const setTypeData = {
    type: 'hd',
    paletteId: 1,
    sets: [ { id: 180, gender: 'M', club: 0, colorable: true, selectable: true, parts: [ { id: 1, type: 'hd', colorable: true, index: 0, colorindex: 1 } ] } ]
};

describe('figure set types once disposed', () =>
{
    it('find no part set', () =>
    {
        const setType = new SetType(setTypeData);

        expect(setType.getPartSet(180)).not.toBeNull();

        setType.dispose();

        // Used to throw: dispose dropped the part set map.
        expect(setType.getPartSet(180)).toBeNull();
        expect(setType.getDefaultPartSet('M')).toBeNull();
    });

    it('find no part', () =>
    {
        const partSet = new FigurePartSet('hd', setTypeData.sets[0]);

        expect(partSet.getPart('hd', 1)).not.toBeNull();

        partSet.dispose();

        // Used to throw: dispose dropped the part list.
        expect(partSet.getPart('hd', 1)).toBeNull();
        expect(partSet.parts).toEqual([]);
    });
});
