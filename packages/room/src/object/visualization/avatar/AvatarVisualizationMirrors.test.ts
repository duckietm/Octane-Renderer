import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('AvatarVisualization mirror textures', () =>
{
    const source = readFileSync(join(__dirname, 'AvatarVisualization.ts'), 'utf8');
    const render = source.slice(source.indexOf('private renderMirrorTextures('), source.indexOf('private updateWindowReflectionSource('));

    it('destroys the textures of directions no longer reflected before keeping the new set', () =>
    {
        const prune = render.indexOf('if(mirrors.has(key)) continue;');

        expect(prune).toBeGreaterThan(-1);
        expect(render.indexOf('this._reflectionMirrorTextures.delete(key);')).toBeGreaterThan(prune);
        expect(render.indexOf('this._reflectionMirrors = mirrors;')).toBeGreaterThan(prune);
    });

    it('removes the window reflection entry on dispose with the id read before the object is cleared', () =>
    {
        const dispose = source.slice(source.indexOf('public dispose(): void'), source.indexOf('public update(geometry'));
        const read = dispose.indexOf('const reflectedId = this.object?.id;');
        const superDispose = dispose.indexOf('super.dispose();');

        expect(read).toBeGreaterThan(-1);
        expect(read).toBeLessThan(superDispose);
        expect(dispose).toContain('RoomWindowReflectionState.removeAvatar(reflectedId, reflectedRoomId);');
        expect(dispose).not.toContain('if(this.object) RoomWindowReflectionState.removeAvatar');
    });
});
