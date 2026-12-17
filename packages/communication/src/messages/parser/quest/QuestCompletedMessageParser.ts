import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { QuestMessageData } from './QuestMessageData';

export class QuestCompletedMessageParser implements IMessageParser
{
    private _questData: QuestMessageData | null = null;
    private _showDialog: boolean = false;

    public flush(): boolean
    {
        this._questData = null;
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._questData = new QuestMessageData(wrapper);
        this._showDialog = wrapper.readBoolean();
        return true;
    }

    public get questData(): QuestMessageData | null
    {
        return this._questData;
    }

    public get showDialog(): boolean
    {
        return this._showDialog;
    }
}
