import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { GroupDataBadgePart } from './utils';

export class GroupSettingsParser implements IMessageParser
{
    private _roomId: number = 0;
    private _roomName: string | null = null;
    private _id: number = 0;
    private _title: string = '';
    private _description: string = '';
    private _colorA: number = 0;
    private _colorB: number = 0;
    private _state: number = 0;
    private _canMembersDecorate: boolean = false;
    private _badgeParts: Map<number, GroupDataBadgePart> = new Map();
    private _badgeCode: string = '';
    private _membersCount: number = 0;
    private _hasForum: boolean = false;
    private _allowPrivateInvitations: boolean = false;

    public flush(): boolean
    {
        this._roomId = 0;
        this._roomName = null;
        this._id = 0;
        this._title = '';
        this._description = '';
        this._colorA = 0;
        this._colorB = 0;
        this._state = 0;
        this._canMembersDecorate = false;
        this._badgeParts = new Map();
        this._badgeCode = '';
        this._membersCount = 0;
        this._hasForum = false;
        this._allowPrivateInvitations = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        // Every room the owner could pick as the group's home: id, name, flag. The home room's id follows the
        // description; its name is the one of the matching entry.
        const roomCount = wrapper.readInt();
        const rooms = new Map<number, string>();

        for(let i = 0; i < roomCount; i++)
        {
            const roomId = wrapper.readInt();
            const roomName = wrapper.readString();
            wrapper.readBoolean();

            rooms.set(roomId, roomName);

            if(i === 0)
            {
                this._roomId = roomId;
                this._roomName = roomName;
            }
        }

        wrapper.readBoolean();

        this._id = wrapper.readInt();
        this._title = wrapper.readString();
        this._description = wrapper.readString();

        const homeRoomId = wrapper.readInt();

        if(rooms.has(homeRoomId))
        {
            this._roomId = homeRoomId;
            this._roomName = rooms.get(homeRoomId) ?? null;
        }

        this._colorA = wrapper.readInt();
        this._colorB = wrapper.readInt();
        this._state = wrapper.readInt();
        this._canMembersDecorate = wrapper.readInt() === 0;

        wrapper.readBoolean();
        wrapper.readString();

        const badgePartsCount = wrapper.readInt();

        for(let i = 0; i < badgePartsCount; i++)
        {
            const part = new GroupDataBadgePart(i === 0);

            part.key = wrapper.readInt();
            part.color = wrapper.readInt();
            part.position = wrapper.readInt();

            if(part.key === 0)
            {
                part.position = 4;
            }

            this._badgeParts.set(i, part);
        }

        this._badgeCode = wrapper.readString();
        this._membersCount = wrapper.readInt();
        this._hasForum = wrapper.readBoolean();

        if(wrapper.bytesAvailable) this._allowPrivateInvitations = wrapper.readBoolean();

        return true;
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    public get roomName(): string | null
    {
        return this._roomName;
    }

    public get id(): number
    {
        return this._id;
    }

    public get title(): string
    {
        return this._title;
    }

    public get description(): string
    {
        return this._description;
    }

    public get colorA(): number
    {
        return this._colorA;
    }

    public get colorB(): number
    {
        return this._colorB;
    }

    public get state(): number
    {
        return this._state;
    }

    public get canMembersDecorate(): boolean
    {
        return this._canMembersDecorate;
    }

    public get badgeParts(): Map<number, GroupDataBadgePart>
    {
        return this._badgeParts;
    }

    public get badgeCode(): string
    {
        return this._badgeCode;
    }

    public get membersCount(): number
    {
        return this._membersCount;
    }

    public get hasForum(): boolean
    {
        return this._hasForum;
    }

    /** Whether the admins may invite too while the group is private. */
    public get allowPrivateInvitations(): boolean
    {
        return this._allowPrivateInvitations;
    }
}
