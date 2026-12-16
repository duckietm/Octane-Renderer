import { IAdvancedMap } from '@octane/api';

export class AdvancedMap<T, U> implements IAdvancedMap<T, U>
{
    private _length: number;
    private _dictionary: Map<T, U> | null;
    private _array: U[];
    private _keys: T[];

    constructor(map: Map<T, U> | null = null)
    {
        this._length = 0;
        this._dictionary = new Map();
        this._array = [];
        this._keys = [];

        if(map) for(const [key, value] of map.entries()) this.add(key, value);
    }

    public get length(): number
    {
        return this._length;
    }

    public get disposed(): boolean
    {
        return (!this._dictionary);
    }

    public dispose(): void
    {
        if(this._dictionary)
        {
            this._dictionary.clear();

            this._dictionary = null;
        }

        this._length = 0;
        this._array = [];
        this._keys = [];
    }

    public reset(): void
    {
        if(this._dictionary) for(const key of [ ...this._dictionary.keys() ]) this._dictionary.delete(key);

        this._length = 0;
        this._array = [];
        this._keys = [];
    }

    public unshift(key: T, value: U): boolean
    {
        if(!this._dictionary || (this._dictionary.get(key) !== undefined)) return false;

        this._dictionary.set(key, value);

        this._array.unshift(value);
        this._keys.unshift(key);

        this._length++;

        return true;
    }

    public add(key: T, value: U): boolean
    {
        if(!this._dictionary || (this._dictionary.get(key) !== undefined)) return false;

        this._dictionary.set(key, value);

        this._array[this._length] = value;
        this._keys[this._length] = key;

        this._length++;

        return true;
    }

    public remove(key: T): U | null
    {
        const value = this._dictionary?.get(key);

        if(!value) return null;

        const index = this._array.indexOf(value);

        if(index >= 0)
        {
            this._array.splice(index, 1);
            this._keys.splice(index, 1);

            this._length--;
        }

        this._dictionary?.delete(key);

        return value;
    }

    public getWithIndex(index: number): U | null
    {
        if((index < 0) || (index >= this._length)) return null;

        return this._array[index];
    }

    public getKey(index: number): T | null
    {
        if((index < 0) || (index >= this._length)) return null;

        return this._keys[index];
    }

    public getKeys(): T[]
    {
        return this._keys.slice();
    }

    public hasKey(key: T): boolean
    {
        return (this._keys.indexOf(key) > -1);
    }

    public getValue(key: T): U | undefined
    {
        return this._dictionary?.get(key);
    }

    public getValues(): U[]
    {
        return this._array.slice();
    }

    public hasValue(value: U): boolean
    {
        return (this._array.indexOf(value) > -1);
    }

    public indexOf(value: U): number
    {
        return this._array.indexOf(value);
    }

    public concatenate(newValues: IAdvancedMap<T, U>): void
    {
        const source = (newValues as AdvancedMap<T, U>);

        // Taken by index on both sides: a key looked up in the source would read as absent for a
        // value that is itself null or undefined.
        for(let i = 0; i < source._keys.length; i++) this.add(source._keys[i], source._array[i]);
    }

    public clone(): IAdvancedMap<T, U>
    {
        const map = new AdvancedMap<T, U>();

        map.concatenate(this);

        return map;
    }
}
