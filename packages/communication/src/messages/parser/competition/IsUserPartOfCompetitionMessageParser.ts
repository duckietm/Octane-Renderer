import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class IsUserPartOfCompetitionMessageParser implements IMessageParser
{
    private _isPartOf: boolean = false;
    private _targetId: number = 0;

    public flush(): boolean
    {
        this._isPartOf = false;
        this._targetId = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        this._isPartOf = wrapper.readBoolean();
        this._targetId = wrapper.readInt();

        return true;
    }

    public get isPartOf(): boolean
    {
        return this._isPartOf;
    }

    public get targetId(): number
    {
        return this._targetId;
    }
}
