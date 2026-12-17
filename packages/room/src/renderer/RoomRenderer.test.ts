import { describe, expect, it } from 'vitest';
// The package index first: the room utils and objects import each other.
import '../index';
import { RoomRenderer } from './RoomRenderer';

const roomObject = (instanceId: number) => ({ instanceId }) as never;

describe('RoomRenderer', () =>
{
    it('reads as empty once disposed instead of throwing', () =>
    {
        const renderer = new RoomRenderer();
        const object = roomObject(4);

        renderer.addObject(object);

        expect(renderer.getRoomObject(4)).toBe(object);

        renderer.dispose();

        expect(renderer.disposed).toBe(true);
        expect(renderer.getRoomObject(4)).toBeNull();
        expect(() => renderer.reset()).not.toThrow();
        expect(() => renderer.removeObject(object)).not.toThrow();
        expect(renderer.getCanvas(1)).toBeNull();
    });
});
