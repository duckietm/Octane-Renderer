import { IMessageComposer } from '@octane/api';

export class Game2GameChatMessageComposer implements IMessageComposer<ConstructorParameters<typeof Game2GameChatMessageComposer>>
{
    private _data: ConstructorParameters<typeof Game2GameChatMessageComposer> | null;

    constructor(chatLine: string)
    {
        this._data = [ chatLine ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('Game2GameChatMessageComposer is disposed');

        return this._data;
    }
}
