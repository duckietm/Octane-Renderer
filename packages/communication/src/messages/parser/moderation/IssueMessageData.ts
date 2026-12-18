import { PatternMatchData } from './PatternMatchData';

export class IssueMessageData
{
    public static STATE_OPEN: number = 1;
    public static STATE_PICKED: number = 2;
    public static STATE_CLOSED: number = 3;

    private _issueId: number;
    private _state: number;
    private _categoryId: number;
    private _reportedCategoryId: number;
    private _issueAgeInMilliseconds: number;
    private _priority: number;
    private _groupingId: number;
    private _reporterUserId: number;
    private _reporterUserName: string | null;
    private _reportedUserId: number;
    private _reportedUserName: string | null;
    private _pickerUserId: number;
    private _pickerUserName: string;
    private _message: string | null;
    private _chatRecordId: number;
    private _patterns: PatternMatchData[];
    private _disposed: boolean = false;
    private _creationTimeInMilliseconds: number;

    constructor(issueId: number, state: number, categoryId: number, reportedCategoryId: number,
        issueAgeinMs: number, priority: number, groupingId: number, reporterUserId: number, reporterUsername: string | null,
        reportedUserId: number, reportedUsername: string | null, pickerUserId: number, pickerUsername: string, message: string | null,
        chatRecordId: number, patterns: PatternMatchData[])
    {
        this._issueId = issueId;
        this._state = state;
        this._categoryId = categoryId;
        this._reportedCategoryId = reportedCategoryId;
        this._issueAgeInMilliseconds = issueAgeinMs;
        this._priority = priority;
        this._groupingId = groupingId;
        this._reporterUserId = reporterUserId;
        this._reporterUserName = reporterUsername;
        this._reportedUserId = reportedUserId;
        this._reportedUserName = reportedUsername;
        this._pickerUserId = pickerUserId;
        this._pickerUserName = pickerUsername;
        this._message = message;
        this._chatRecordId = chatRecordId;
        this._patterns = patterns;
        this._creationTimeInMilliseconds = 0; //0
    }

    public get issueId(): number
    {
        return this._issueId;
    }

    public get state(): number
    {
        return this._state;
    }

    public get categoryId(): number
    {
        return this._categoryId;
    }

    public get reportedCategoryId(): number
    {
        return this._reportedCategoryId;
    }

    public get issueAgeInMilliseconds(): number
    {
        return this._issueAgeInMilliseconds;
    }

    public get priority(): number
    {
        return this._priority;
    }

    public get groupingId(): number
    {
        return this._groupingId;
    }

    public get reporterUserId(): number
    {
        return this._reporterUserId;
    }

    public get reporterUserName(): string | null
    {
        return this._reporterUserName;
    }

    public get reportedUserId(): number
    {
        return this._reportedUserId;
    }

    public get reportedUserName(): string | null
    {
        return this._reportedUserName;
    }

    public get pickerUserId(): number
    {
        return this._pickerUserId;
    }

    public get pickerUserName(): string
    {
        return this._pickerUserName;
    }

    public get message(): string | null
    {
        return this._message;
    }

    public get chatRecordId(): number
    {
        return this._chatRecordId;
    }

    public get patterns(): PatternMatchData[]
    {
        return this._patterns;
    }

    public dispose(): void
    {

        if(this.disposed)
        {
            return;
        }
        for(const pattern of this._patterns)
        {
            pattern.dispose();
        }
        this._patterns = [];
        this._disposed = true;
    }

    public get disposed(): boolean
    {
        return this._disposed;
    }

    public getOpenTime(currentTimeInMilliseconds: number): string
    {
        const totalSeconds: number = (((this._issueAgeInMilliseconds + currentTimeInMilliseconds) - this._creationTimeInMilliseconds) / 1000);
        const totalMinutes: number = (totalSeconds / 60);
        const minutes: number = (totalMinutes % 60);
        const hours: number = (totalMinutes / 60);
        const minutesText: string = (((minutes < 10) ? '0' : '') + minutes);
        const hoursText: string = (((hours < 10) ? '0' : '') + hours);
        return (hoursText + ':') + minutesText;
    }
}
