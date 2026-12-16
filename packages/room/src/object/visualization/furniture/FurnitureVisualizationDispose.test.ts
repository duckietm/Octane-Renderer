import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('furniture visualizations', () =>
{
    // FurnitureVisualization.dispose takes the window reflection, the variable fx textures and the wired highlight
    // with it: an override that leaves the parent out leaks them (the planet system did).
    it('call the parent dispose from every dispose they override', () =>
    {
        const missing: string[] = [];

        for(const file of readdirSync(__dirname).filter(name => name.endsWith('.ts') && !name.endsWith('.test.ts')))
        {
            const source = readFileSync(join(__dirname, file), 'utf8');
            const start = source.indexOf('public dispose(): void');

            if(start === -1 || !/export class \w+ extends \w*Visualization\b/.test(source)) continue;

            const next = source.indexOf('\n    public ', start + 1);
            const nextProtected = source.indexOf('\n    protected ', start + 1);
            const ends = [ next, nextProtected, source.length ].filter(index => index > start);
            const body = source.slice(start, Math.min(...ends));

            if(!body.includes('super.dispose()')) missing.push(file);
        }

        expect(missing).toEqual([]);
    });
});
