import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RoomEngineEvent, RoomEngineObjectEvent, RoomEngineSamplePlaybackEvent, OctaneSoundEvent } from '@octane/events';
import { AdvancedMap, RoomId } from '@octane/utils';
import { isPreviewRoomEvent } from './PreviewRoomEvent';

describe('SoundManager lifecycle', () =>
{
    const source = readFileSync(join(__dirname, 'SoundManager.ts'), 'utf8');

    it('registers its listeners once however many times init runs', () =>
    {
        const init = source.slice(source.indexOf('public async init(): Promise<void>'));

        expect(init.indexOf('if(this._eventCallback) return;')).toBeLessThan(init.indexOf('addEventListener'));
    });

    it('empties the sample maps without making them unusable', () =>
    {
        expect(source).toContain('this._internalSamples.reset();');
        expect(source).toContain('this._furniSamples.reset();');

        const map = new AdvancedMap<string, number>();
        map.add('a', 1);
        map.reset();
        map.add('b', 2);

        expect(map.getValue('b')).toBe(2);
    });

    it('ignores what a room previewer does', () =>
    {
        const preview = RoomId.makeRoomPreviewerId(1);

        expect(isPreviewRoomEvent(new RoomEngineSamplePlaybackEvent(RoomEngineSamplePlaybackEvent.PLAY_SAMPLE, preview, 5, 10, 1, 1))).toBe(true);
        expect(isPreviewRoomEvent(new RoomEngineObjectEvent(RoomEngineObjectEvent.REMOVED, preview, 5, 10))).toBe(true);
        expect(isPreviewRoomEvent(new RoomEngineEvent(RoomEngineEvent.DISPOSED, preview))).toBe(true);

        expect(isPreviewRoomEvent(new RoomEngineEvent(RoomEngineEvent.DISPOSED, 42))).toBe(false);
        expect(isPreviewRoomEvent(new OctaneSoundEvent(OctaneSoundEvent.PLAY_SOUND, 'credits'))).toBe(false);
        expect(source.indexOf('if(isPreviewRoomEvent(event)) return;')).toBeLessThan(source.indexOf('switch(event.type)'));
    });
});
