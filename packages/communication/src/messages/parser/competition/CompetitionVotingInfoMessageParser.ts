import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { CompetitionVotingInfoResult } from './CompetitionVotingInfoResult';

export class CompetitionVotingInfoMessageParser implements IMessageParser
{
    private _goalId: number = 0;
    private _goalCode: string = '';
    private _resultCode: number = 0;
    private _votesRemaining: number = 0;

    public flush(): boolean
    {
        this._goalId = 0;
        this._goalCode = '';
        this._resultCode = 0;
        this._votesRemaining = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        this._goalId = wrapper.readInt();
        this._goalCode = wrapper.readString();
        this._resultCode = wrapper.readInt();
        this._votesRemaining = wrapper.readInt();

        return true;
    }

    public get goalId(): number
    {
        return this._goalId;
    }

    public get goalCode(): string
    {
        return this._goalCode;
    }

    public get isVotingAllowedForUser(): boolean
    {
        return (this._resultCode === CompetitionVotingInfoResult.ALLOWED);
    }

    public get votesRemaining(): number
    {
        return this._votesRemaining;
    }

    public get resultCode(): number
    {
        return this._resultCode;
    }
}
