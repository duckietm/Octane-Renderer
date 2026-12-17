import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { PlayListEntry } from './PlayListEntry';

export class PlayListSongAddedMessageParser implements IMessageParser
{
    private _entry: PlayListEntry | null = null;

    flush(): boolean
    {
        this._entry = null;
        return true;
    }

    parse(wrapper: IMessageDataWrapper): boolean
    {
        this._entry = new PlayListEntry(wrapper.readInt(), wrapper.readInt(), wrapper.readString(), wrapper.readString());
        return true;
    }

    public get entry(): PlayListEntry | null
    {
        return this._entry;
    }
}
