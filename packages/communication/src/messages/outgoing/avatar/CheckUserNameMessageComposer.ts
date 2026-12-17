import { IMessageComposer } from '@octane/api';

export class CheckUserNameMessageComposer implements IMessageComposer<ConstructorParameters<typeof CheckUserNameMessageComposer>>
{
    private _data: ConstructorParameters<typeof CheckUserNameMessageComposer> | null;

    constructor(name: string)
    {
        this._data = [name];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('CheckUserNameMessageComposer is disposed');

        return this._data;
    }
}
