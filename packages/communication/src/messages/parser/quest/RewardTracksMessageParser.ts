import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { RewardTrackData } from './RewardTrackData';

/** RewardTracks (2327): every active track; `disabled` wipes them, `reload` rebuilds the windows. */
export class RewardTracksMessageParser implements IMessageParser
{
    private _disabled: boolean = false;
    private _tracks: RewardTrackData[] = [];
    private _reload: boolean = false;

    public flush(): boolean
    {
        this._disabled = false;
        this._tracks = [];
        this._reload = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._disabled = wrapper.readBoolean();

        const count = wrapper.readInt();

        for(let i = 0; i < count; i++) this._tracks.push(new RewardTrackData(wrapper));

        this._reload = wrapper.readBoolean();

        // After AIR's fields: the tracks in their claim grace, as count + (track id, unix time the grace ends).
        if(!wrapper.bytesAvailable) return true;

        const claimOnlyCount = wrapper.readInt();

        for(let i = 0; i < claimOnlyCount; i++)
        {
            const trackId = wrapper.readString();
            const claimOnlyUntil = wrapper.readInt();
            const track = this._tracks.find(existing => existing.id === trackId);

            if(track) track.claimOnlyUntil = claimOnlyUntil;
        }

        return true;
    }

    public get disabled(): boolean
    {
        return this._disabled;
    }

    public get tracks(): RewardTrackData[]
    {
        return this._tracks;
    }

    public get reload(): boolean
    {
        return this._reload;
    }
}
