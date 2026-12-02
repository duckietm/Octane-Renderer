/** The highest worn badge slot taken as a position; a larger or non-positive number is treated as no slot. */
export const MAX_WORN_BADGE_SLOT = 64;

/**
 * The worn badges by slot: slot 1 at index 0, '' where a slot is empty, so a layout with gaps keeps its
 * gaps. A badge without a usable slot takes the first free place after the others.
 */
export const placeWornBadges = (badges: ReadonlyArray<{ slotId: number; badgeCode: string }>): string[] =>
{
    const placed: string[] = [];
    const unplaced: string[] = [];

    for(const { slotId, badgeCode } of badges)
    {
        const index = slotId - 1;

        if(!Number.isInteger(slotId) || index < 0 || slotId > MAX_WORN_BADGE_SLOT || placed[index]) unplaced.push(badgeCode);
        else placed[index] = badgeCode;
    }

    for(let index = 0; index < placed.length; index++) placed[index] = placed[index] ?? '';

    for(const badgeCode of unplaced)
    {
        const free = placed.indexOf('');

        if(free === -1) placed.push(badgeCode);
        else placed[free] = badgeCode;
    }

    return placed;
};
