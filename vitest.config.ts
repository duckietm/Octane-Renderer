import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export const aliases = {
    '@octane/api': resolve(import.meta.dirname, 'packages/api/src'),
    '@octane/assets': resolve(import.meta.dirname, 'packages/assets/src'),
    '@octane/avatar': resolve(import.meta.dirname, 'packages/avatar/src'),
    '@octane/camera': resolve(import.meta.dirname, 'packages/camera/src'),
    '@octane/communication': resolve(import.meta.dirname, 'packages/communication/src'),
    '@octane/configuration': resolve(import.meta.dirname, 'packages/configuration/src'),
    '@octane/events': resolve(import.meta.dirname, 'packages/events/src'),
    '@octane/localization': resolve(import.meta.dirname, 'packages/localization/src'),
    '@octane/room': resolve(import.meta.dirname, 'packages/room/src'),
    '@octane/session': resolve(import.meta.dirname, 'packages/session/src'),
    '@octane/sound': resolve(import.meta.dirname, 'packages/sound/src'),
    '@octane/utils': resolve(import.meta.dirname, 'packages/utils/src')
};

export default defineConfig({
    test: {
        globals: true,
        environment: 'jsdom',
        include: ['packages/**/*.{test,spec}.{js,ts}'],
        exclude: ['**/node_modules/**', '**/dist/**', '**/*.e2e.test.ts'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            include: ['packages/*/src/**/*.ts'],
            exclude: [
                '**/node_modules/**',
                '**/dist/**',
                '**/*.d.ts',
                '**/index.ts',
                '**/*.test.ts',
                '**/*.spec.ts'
            ]
        },
        alias: aliases
    },
    resolve: {
        alias: aliases
    }
});
