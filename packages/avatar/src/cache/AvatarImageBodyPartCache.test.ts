import { describe, expect, it } from 'vitest';
import { ActiveActionData } from '../actions';
import { AvatarImageBodyPartCache } from './AvatarImageBodyPartCache';

describe('AvatarImageBodyPartCache once disposed', () =>
{
    it('takes an action without throwing and has no action cache', () =>
    {
        const cache = new AvatarImageBodyPartCache();
        const action = new ActiveActionData('std');

        cache.setAction(action, 1);
        cache.dispose();

        // Used to throw: dispose dropped the action cache map.
        expect(() => cache.setAction(new ActiveActionData('wlk'), 2)).not.toThrow();
        expect(cache.getActionCache()).toBeNull();
    });
});
