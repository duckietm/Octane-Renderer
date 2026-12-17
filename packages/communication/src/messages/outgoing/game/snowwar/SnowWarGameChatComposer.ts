import { IMessageComposer } from '@octane/api';

export class SnowWarGameChatComposer implements IMessageComposer<ConstructorParameters<typeof SnowWarGameChatComposer>>
{
    private _data: ConstructorParameters<typeof SnowWarGameChatComposer> | null;

    constructor(message: string)
    {
        this._data = [ message ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('SnowWarGameChatComposer is disposed');

        return this._data;
    }
}
