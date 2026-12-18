import { IMessageComposer } from '@octane/api';

export class ChangeUserNameMessageComposer implements IMessageComposer<ConstructorParameters<typeof ChangeUserNameMessageComposer>>
{
    private _data: ConstructorParameters<typeof ChangeUserNameMessageComposer> | null;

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
        if(this._data === null) throw new Error('ChangeUserNameMessageComposer is disposed');

        return this._data;
    }
}
