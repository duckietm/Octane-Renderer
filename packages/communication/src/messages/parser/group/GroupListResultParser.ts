import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { GroupListEntryData, readGroupListEntry } from './GroupInvitationData';

/**
 * A chunk of a groups overview list (AIR 3388, custom id 9501 here): int requestId, int resultCode, int listType,
 * int chunkIndex, int chunkSize, string query, int totalResults, int count, count entries (GroupSummary plus the
 * fields of the list type). A negative count makes the packet invalid.
 */
export class GroupListResultParser implements IMessageParser
{
    private _requestId: number = 0;
    private _resultCode: number = 0;
    private _listType: number = 0;
    private _chunkIndex: number = 0;
    private _chunkSize: number = 0;
    private _query: string = '';
    private _totalResults: number = 0;
    private _entries: GroupListEntryData[] = [];

    public flush(): boolean
    {
        this._requestId = 0;
        this._resultCode = 0;
        this._listType = 0;
        this._chunkIndex = 0;
        this._chunkSize = 0;
        this._query = '';
        this._totalResults = 0;
        this._entries = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._requestId = wrapper.readInt();
        this._resultCode = wrapper.readInt();
        this._listType = wrapper.readInt();
        this._chunkIndex = wrapper.readInt();
        this._chunkSize = wrapper.readInt();
        this._query = wrapper.readString();
        this._totalResults = wrapper.readInt();

        const count = wrapper.readInt();

        if(count < 0) return false;

        const entries: GroupListEntryData[] = [];

        for(let index = 0; index < count; index++) entries.push(readGroupListEntry(wrapper, this._listType));

        this._entries = entries;

        return true;
    }

    public get requestId(): number
    {
        return this._requestId;
    }

    public get resultCode(): number
    {
        return this._resultCode;
    }

    public get listType(): number
    {
        return this._listType;
    }

    public get chunkIndex(): number
    {
        return this._chunkIndex;
    }

    public get chunkSize(): number
    {
        return this._chunkSize;
    }

    public get query(): string
    {
        return this._query;
    }

    public get totalResults(): number
    {
        return this._totalResults;
    }

    public get entries(): readonly GroupListEntryData[]
    {
        return this._entries;
    }
}
