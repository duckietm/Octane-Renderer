import { IMessageDataWrapper } from '@octane/api';
import { CampaignCalendarReward } from './CampaignCalendarReward';

export class CampaignCalendarData
{
    private _campaignName: string | null = null;
    private _campaignImage: string | null = null;
    private _currentDay: number | null = null;
    private _campaignDays: number | null = null;
    private _openedDays: number[] | null = null;
    private _missedDays: number[] | null = null;
    private _openedRewards: Map<number, CampaignCalendarReward> = new Map();

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._campaignName = wrapper.readString();
        this._campaignImage = wrapper.readString();
        this._currentDay = wrapper.readInt();
        this._campaignDays = wrapper.readInt();
        this._openedDays = [];

        let count = wrapper.readInt();

        for(let i = 0; i < count; i++)
        {
            this._openedDays.push(wrapper.readInt());
        }

        this._missedDays = [];

        count = wrapper.readInt();

        for(let i = 0; i < count; i++)
        {
            this._missedDays.push(wrapper.readInt());
        }

        this._openedRewards = new Map();

        // Octane servers also send what every opened day held; AIR's packet ends here.
        if(!wrapper.bytesAvailable) return true;

        count = wrapper.readInt();

        for(let i = 0; i < count; i++)
        {
            const day = wrapper.readInt();

            this._openedRewards.set(day, CampaignCalendarReward.parse(wrapper));
        }

        return true;
    }

    public clone(): CampaignCalendarData
    {
        const data = new CampaignCalendarData();

        data.campaignDays = this._campaignDays;
        data.campaignImage = this._campaignImage;
        data.campaignName = this._campaignName;
        data.currentDay = this._currentDay;
        data.missedDays = this._missedDays;
        data.openedDays = this._openedDays;
        data.openedRewards = this._openedRewards;

        return data;
    }

    public get campaignName(): string | null
    {
        return this._campaignName;
    }

    public set campaignName(name: string | null)
    {
        this._campaignName = name;
    }

    public get campaignImage(): string | null
    {
        return this._campaignImage;
    }

    public set campaignImage(image: string | null)
    {
        this._campaignImage = image;
    }

    public get currentDay(): number | null
    {
        return this._currentDay;
    }

    public set currentDay(day: number | null)
    {
        this._currentDay = day;
    }

    public get campaignDays(): number | null
    {
        return this._campaignDays;
    }

    public set campaignDays(days: number | null)
    {
        this._campaignDays = days;
    }

    public get openedDays(): number[] | null
    {
        return this._openedDays;
    }

    public set openedDays(days: number[] | null)
    {
        this._openedDays = days;
    }

    public get missedDays(): number[] | null
    {
        return this._missedDays;
    }

    public set missedDays(days: number[] | null)
    {
        this._missedDays = days;
    }

    /** What each opened day held, by day, when the server sends it. */
    public get openedRewards(): Map<number, CampaignCalendarReward>
    {
        return this._openedRewards;
    }

    public set openedRewards(rewards: Map<number, CampaignCalendarReward>)
    {
        this._openedRewards = rewards;
    }
}
