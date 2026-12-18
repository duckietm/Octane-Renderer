import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { CampaignCalendarData } from './CampaignCalendarData';

export class CampaignCalendarDataMessageParser implements IMessageParser
{
    private _calendarData: CampaignCalendarData | null = null;

    public flush(): boolean
    {
        this._calendarData = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._calendarData = new CampaignCalendarData();
        this._calendarData.parse(wrapper);

        return true;
    }

    public get calendarData(): CampaignCalendarData | null
    {
        return this._calendarData;
    }
}
