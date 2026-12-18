import { IMessageDataWrapper } from '@octane/api';
import { ForumData } from './ForumData';

export class ExtendedForumData extends ForumData
{
    private _readPermissions: number = 0;
    private _postMessagePermissions: number = 0;
    private _postThreadPermissions: number = 0;
    private _moderatePermissions: number = 0;
    private _readPermissionError: string = '';
    private _postMessagePermissionError: string = '';
    private _postThreadPermissionError: string = '';
    private _moderatePermissionError: string = '';
    private _reportPermissionError: string = '';
    private _canChangeSettings: boolean = false;
    private _isStaff: boolean = false;

    public static parse(wrapper: IMessageDataWrapper): ExtendedForumData
    {
        const extendedForumData: ExtendedForumData = new ExtendedForumData();

        ForumData.fillFromMessage(extendedForumData, wrapper);

        extendedForumData._readPermissions = wrapper.readInt();
        extendedForumData._postMessagePermissions = wrapper.readInt();
        extendedForumData._postThreadPermissions = wrapper.readInt();
        extendedForumData._moderatePermissions = wrapper.readInt();
        extendedForumData._readPermissionError = wrapper.readString();
        extendedForumData._postMessagePermissionError = wrapper.readString();
        extendedForumData._postThreadPermissionError = wrapper.readString();
        extendedForumData._moderatePermissionError = wrapper.readString();
        extendedForumData._reportPermissionError = wrapper.readString();
        extendedForumData._canChangeSettings = wrapper.readBoolean();
        extendedForumData._isStaff = wrapper.readBoolean();

        return extendedForumData;
    }

    public get readPermissions(): number
    {
        return this._readPermissions;
    }

    public get postMessagePermissions(): number
    {
        return this._postMessagePermissions;
    }

    public get postThreadPermissions(): number
    {
        return this._postThreadPermissions;
    }

    public get moderatePermissions(): number
    {
        return this._moderatePermissions;
    }

    /** AIR canRead: the forum may be read when the server gave no read permission error. */
    public get canRead(): boolean
    {
        return (this._readPermissionError.length === 0);
    }

    public get canReport(): boolean
    {
        return true;
    }

    /** AIR canPostMessage: no post message permission error. */
    public get canPostMessage(): boolean
    {
        return (this._postMessagePermissionError.length === 0);
    }

    /** AIR canPostThread: no post thread permission error. */
    public get canPostThread(): boolean
    {
        return (this._postThreadPermissionError.length === 0);
    }

    /** AIR canModerate: no moderate permission error. */
    public get canModerate(): boolean
    {
        return (this._moderatePermissionError.length === 0);
    }

    public get canChangeSettings(): boolean
    {
        return this._canChangeSettings;
    }

    public get isStaff(): boolean
    {
        return this._isStaff;
    }

    public get readPermissionError(): string
    {
        return this._readPermissionError;
    }

    public get postMessagePermissionError(): string
    {
        return this._postMessagePermissionError;
    }

    public get postThreadPermissionError(): string
    {
        return this._postThreadPermissionError;
    }

    public get moderatePermissionError(): string
    {
        return this._moderatePermissionError;
    }

    public get reportPermissionError(): string
    {
        return this._reportPermissionError;
    }
}
