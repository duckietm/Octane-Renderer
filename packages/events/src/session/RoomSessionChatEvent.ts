import { IRoomSession } from '@octane/api';
import { RoomSessionEvent } from './RoomSessionEvent';

export class RoomSessionChatEvent extends RoomSessionEvent
{
    public static CHAT_EVENT: string = 'RSCE_CHAT_EVENT';
    public static FLOOD_EVENT: string = 'RSCE_FLOOD_EVENT';

    public static CHAT_TYPE_SPEAK: number = 0;
    public static CHAT_TYPE_WHISPER: number = 1;
    public static CHAT_TYPE_SHOUT: number = 2;
    public static CHAT_TYPE_RESPECT: number = 3;
    public static CHAT_TYPE_PETRESPECT: number = 4;
    public static CHAT_TYPE_HAND_ITEM_RECEIVED: number = 5;
    public static CHAT_TYPE_PETTREAT: number = 6;
    public static CHAT_TYPE_PETREVIVE: number = 7;
    public static CHAT_TYPE_PET_REBREED_FERTILIZE: number = 8;
    public static CHAT_TYPE_PET_SPEED_FERTILIZE: number = 9;
    public static CHAT_TYPE_MUTE_REMAINING: number = 10;
    // AIR 13 `SpecialSystemChat` (1971): RoomChatHandler.onSpecialSystemChat
    // dispatches chat type 12 with the specialSystemType in extraParam.
    public static CHAT_TYPE_SPECIAL_SYSTEM: number = 12;

    private _objectId: number;
    private _message: string;
    private _chatType: number;
    private _chatColours: string;
    private _links: string[] | null;
    private _extraParam: number;
    private _style: number;
    private _prefixText: string;
    private _prefixColor: string;
    private _prefixIcon: string;
    private _prefixEffect: string;
    private _prefixFont: string;
    private _nickIcon: string;
    private _displayOrder: string;
    private _bubbleWidthOverride: number;
    private _hideUsername: boolean;
    private _speechIndicatorColor: number;

    constructor(type: string, session: IRoomSession, objectId: number, message: string, chatType: number, style: number = 0, chatColours: string = '', links: string[] | null = null, extraParam: number = -1, prefixText: string = '', prefixColor: string = '', prefixIcon: string = '', prefixEffect: string = '', prefixFont: string = '', nickIcon: string = '', displayOrder: string = 'icon-prefix-name', bubbleWidthOverride: number = -1, hideUsername: boolean = false, speechIndicatorColor: number = -1)
    {
        super(type, session);

        this._objectId = objectId;
        this._message = message;
        this._chatType = chatType;
        this._chatColours = chatColours;
        this._links = links;
        this._extraParam = extraParam;
        this._style = style;
        this._prefixText = prefixText;
        this._prefixColor = prefixColor;
        this._prefixIcon = prefixIcon;
        this._prefixEffect = prefixEffect;
        this._prefixFont = prefixFont;
        this._nickIcon = nickIcon;
        this._displayOrder = displayOrder;
        this._bubbleWidthOverride = bubbleWidthOverride;
        this._hideUsername = hideUsername;
        this._speechIndicatorColor = speechIndicatorColor;
    }

    public get objectId(): number
    {
        return this._objectId;
    }

    public get message(): string
    {
        return this._message;
    }

    public get chatType(): number
    {
        return this._chatType;
    }

    public get links(): string[] | null
    {
        return this._links;
    }

    public get extraParam(): number
    {
        return this._extraParam;
    }

    public get style(): number
    {
        return this._style;
    }

    public get chatColours(): string
    {
        return this._chatColours;
    }

    public get prefixText(): string
    {
        return this._prefixText;
    }

    public get prefixColor(): string
    {
        return this._prefixColor;
    }

    public get prefixIcon(): string
    {
        return this._prefixIcon;
    }

    public get prefixEffect(): string
    {
        return this._prefixEffect;
    }

    public get prefixFont(): string
    {
        return this._prefixFont;
    }

    public get nickIcon(): string
    {
        return this._nickIcon;
    }

    public get displayOrder(): string
    {
        return this._displayOrder;
    }

    /** -1 when the message follows the room setting; otherwise 0 wide, 1 normal, 2 thin. */
    public get bubbleWidthOverride(): number
    {
        return this._bubbleWidthOverride;
    }

    /** True when the bubble shows the message without the speaker's name. */
    public get hideUsername(): boolean
    {
        return this._hideUsername;
    }

    /** The wired speech visibility colour index (0-8), -1 when the message has no indicator. */
    public get speechIndicatorColor(): number
    {
        return this._speechIndicatorColor;
    }
}
