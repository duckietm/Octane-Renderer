import { IMessageComposer } from '@octane/api';

export class AuthenticationMessageComposer implements IMessageComposer<string[]>
{
    private _data: string[] | null = null;

    constructor(type: string, keys: string[], values: string[])
    {
        if(keys.length !== values.length) return;

        this._data = [];

        for(let i = 0; i < keys.length; i++)
        {
            this._data.push(keys[i]);
            this._data.push(values[i]);
        }
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('AuthenticationMessageComposer has keys and values of different lengths');

        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
