// Type-checks every package whose tsconfig turns on `strict` and `strictNullChecks`, one package at a time.
//
// The root compile keeps the whole tree non-strict; a package moves to strict by setting both options in its own
// tsconfig. Its program still pulls in the packages it imports, which may not be strict yet, so only the errors
// reported in the package's own files count.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const tsc = join(root, 'node_modules', 'typescript7', 'bin', 'tsc');

export const strictPackages = (packagesDir = join(root, 'packages')) => readdirSync(packagesDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .filter(name =>
    {
        try
        {
            const options = JSON.parse(readFileSync(join(packagesDir, name, 'tsconfig.json'), 'utf8')).compilerOptions ?? {};

            return (options.strict === true) && (options.strictNullChecks === true);
        }
        catch
        {
            return false;
        }
    })
    .sort();

export const ownErrors = (output, name) => output
    .split(/\r?\n/)
    .filter(line => line.includes('error TS') && line.replace(/\\/g, '/').startsWith(`packages/${ name }/`));

if(import.meta.url === pathToFileURL(process.argv[1]).href)
{
    let failed = 0;

    for(const name of strictPackages())
    {
        const run = spawnSync(process.execPath, [ tsc, '--project', `packages/${ name }/tsconfig.json`, '--noEmit' ], { cwd: root, encoding: 'utf8' });
        const errors = ownErrors(`${ run.stdout }${ run.stderr }`, name);

        console.log(`${ name }: ${ errors.length ? `${ errors.length } error(s)` : 'strict, clean' }`);
        for(const error of errors) console.log(`  ${ error }`);

        failed += errors.length;
    }

    process.exitCode = failed ? 1 : 0;
}
