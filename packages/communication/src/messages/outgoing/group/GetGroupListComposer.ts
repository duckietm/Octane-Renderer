import { IMessageComposer } from '@octane/api';

/** The chunk size AIR always asks for (100 rows = 5 pages of 20); the server answer is dropped otherwise. */
export const GROUP_LIST_CHUNK_SIZE = 100;

/** The longest group name filter AIR sends. */
export const GROUP_LIST_QUERY_MAX_LENGTH = 30;

/**
 * Asks a chunk of a groups overview list (AIR 2562): int requestId (echoed back), int listType (3 = invitations),
 * int chunkIndex, int chunkSize (100), string query (trimmed, at most 30 characters),
 * int sortOrder (groups.sort.*: 0 name A-Z, 1 name Z-A, 2 oldest join, 3 newest join, 4 most members, 5 fewest; read
 * for the user's own lists only, and by servers that know it).
 */
export class GetGroupListComposer implements IMessageComposer<[number, number, number, number, string, number]>
{
    private _data: [number, number, number, number, string, number] | null;

    constructor(requestId: number, listType: number, chunkIndex: number = 0, query: string = '', sortOrder: number = 0)
    {
        this._data = [ requestId, listType, chunkIndex, GROUP_LIST_CHUNK_SIZE, query.trim().slice(0, GROUP_LIST_QUERY_MAX_LENGTH), sortOrder ];
    }

    public getMessageArray(): [number, number, number, number, string, number]
    {
        if(this._data === null) throw new Error('GetGroupListComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
