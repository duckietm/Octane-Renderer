import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { ownErrors, strictPackages } from './compile-strict.mjs';

test('a package is strict only when its tsconfig sets both strict and strictNullChecks', () =>
{
    const dir = mkdtempSync(join(tmpdir(), 'compile-strict-'));
    const write = (name, compilerOptions) =>
    {
        mkdirSync(join(dir, name));
        writeFileSync(join(dir, name, 'tsconfig.json'), JSON.stringify({ compilerOptions }));
    };

    write('both', { strict: true, strictNullChecks: true });
    write('strict-only', { strict: true });
    write('none', {});
    mkdirSync(join(dir, 'no-tsconfig'));

    assert.deepEqual(strictPackages(dir), [ 'both' ]);
});

test('only the errors in the package\'s own files count', () =>
{
    const output = [
        'packages/api/src/a.ts(1,1): error TS2322: Type \'null\' is not assignable to type \'string\'.',
        'packages/utils/src/b.ts(2,2): error TS2322: Type \'null\' is not assignable to type \'number\'.',
        'packages\\api\\src\\c.ts(3,3): error TS2564: Property \'x\' has no initializer.',
        'packages/api-extra/src/d.ts(4,4): error TS2322: elsewhere.'
    ].join('\r\n');

    assert.equal(ownErrors(output, 'api').length, 2);
    assert.equal(ownErrors(output, 'utils').length, 1);
});
