import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const sourceFiles = (dir: string): string[] => readdirSync(dir).flatMap(name =>
{
    const path = join(dir, name);

    if(statSync(path).isDirectory()) return sourceFiles(path);

    return (name.endsWith('.ts') && !name.endsWith('.test.ts')) ? [ path ] : [];
});

describe('event type strings', () =>
{
    // Two event classes with one type string are one event to every listener and every switch: the room object's
    // sample and background colour events used the strings of the room engine's.
    it('are unique across all event classes', () =>
    {
        const owners = new Map<string, string[]>();

        for(const file of sourceFiles(__dirname))
        {
            for(const match of readFileSync(file, 'utf8').matchAll(/public static (?:readonly )?[A-Z_0-9]+: string = '([^']+)'/g))
            {
                owners.set(match[1], [ ...(owners.get(match[1]) ?? []), relative(__dirname, file) ]);
            }
        }

        const shared = [ ...owners ].filter(([ , files ]) => files.length > 1);

        expect(owners.size).toBeGreaterThan(100);
        expect(shared).toEqual([]);
    });
});
