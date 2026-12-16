import type { IDisposable } from '../common';

export interface IAdvancedMap<T = unknown, U = unknown> extends IDisposable
{
    dispose(): void;
    reset(): void;
    unshift(key: T, value: U): boolean;
    add(key: T, value: U): boolean;
    remove(key: T): U | null;
    getWithIndex(index: number): U | null;
    getKey(index: number): T | null;
    getKeys(): T[];
    hasKey(key: T): boolean;
    getValue(key: T): U | undefined;
    getValues(): U[];
    hasValue(value: U): boolean;
    indexOf(value: U): number;
    concatenate(newValues: IAdvancedMap<T, U>): void;
    clone(): IAdvancedMap<T, U>;
    readonly length: number;
    readonly disposed: boolean
}
