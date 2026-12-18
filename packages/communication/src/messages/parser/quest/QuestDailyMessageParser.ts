import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { QuestMessageData } from './QuestMessageData';

export class QuestDailyMessageParser implements IMessageParser
{
    private _quest: QuestMessageData | null = null;
    private _easyQuestCount: number | null = null;
    private _hardQuestCount: number | null = null;

    public flush(): boolean
    {
        this._quest = null;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const hasQuest = wrapper.readBoolean();
        if(hasQuest)
        {
            this._quest = new QuestMessageData(wrapper);
            this._easyQuestCount = wrapper.readInt();
            this._hardQuestCount = wrapper.readInt();
        }
        return true;
    }

    public get quest(): QuestMessageData | null
    {
        return this._quest;
    }

    public get easyQuestCount(): number | null
    {
        return this._easyQuestCount;
    }

    public get hardQuestCount(): number | null
    {
        return this._hardQuestCount;
    }
}
