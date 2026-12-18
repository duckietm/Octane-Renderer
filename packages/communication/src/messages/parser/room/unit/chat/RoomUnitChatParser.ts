import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomUnitChatParser implements IMessageParser
{
    private _roomIndex: number = 0;
    private _message: string = '';
    private _gesture: number = 0;
    private _bubble: number = 0;
    private _urls: string[] = [];
    private _chatColours: string = '';
    private _messageLength: number = 0;
    private _prefixText: string = '';
    private _prefixColor: string = '';
    private _prefixIcon: string = '';
    private _prefixEffect: string = '';
    private _prefixFont: string = '';
    private _nickIcon: string = '';
    private _displayOrder: string = 'icon-prefix-name';
    private _bubbleWidthOverride: number = -1;
    private _hideUsername: boolean = false;
    private _speechIndicatorColor: number = -1;

    public flush(): boolean
    {
        this._roomIndex = 0;
        this._message = '';
        this._gesture = 0;
        this._bubble = 0;
        this._urls = [];
        this._chatColours = '';
        this._messageLength = 0;
        this._prefixText = '';
        this._prefixColor = '';
        this._prefixIcon = '';
        this._prefixEffect = '';
        this._prefixFont = '';
        this._nickIcon = '';
        this._displayOrder = 'icon-prefix-name';
        this._bubbleWidthOverride = -1;
        this._hideUsername = false;
        this._speechIndicatorColor = -1;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._roomIndex = wrapper.readInt();
        this._message = wrapper.readString();
        this._gesture = wrapper.readInt();
        this._bubble = wrapper.readInt();

        this.parseUrls(wrapper);

        this._chatColours = wrapper.readString();
        this._messageLength = wrapper.readInt();
        this._prefixText = wrapper.readString();
        this._prefixColor = wrapper.readString();
        this._prefixIcon = wrapper.readString();
        this._prefixEffect = wrapper.readString();
        this._prefixFont = wrapper.readString();
        this._nickIcon = wrapper.readString();
        this._displayOrder = (wrapper.bytesAvailable ? wrapper.readString() : 'icon-prefix-name');
        // A wired message may carry a bubble width of its own; -1 leaves the room setting in charge.
        this._bubbleWidthOverride = (wrapper.bytesAvailable ? wrapper.readInt() : -1);
        // A bot speaking for a wired may hide its name; the bubble itself stays.
        this._hideUsername = (wrapper.bytesAvailable ? wrapper.readBoolean() : false);
        this._speechIndicatorColor = this.readSpeechIndicatorColor(wrapper);

        return true;
    }

    /**
     * The wired speech visibility colour (official `speechIndicatorColor`), the last int of the packet. Read only when
     * exactly one int is left, so a server that writes other optional fields in between never shifts it.
     */
    private readSpeechIndicatorColor(wrapper: IMessageDataWrapper): number
    {
        if(!wrapper.bytesAvailable) return -1;

        const remaining = wrapper.remainingBytes;

        if((typeof remaining === 'number') && (remaining !== 4)) return -1;

        return wrapper.readInt();
    }

    private parseUrls(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._urls = [];

        let totalUrls = wrapper.readInt();

        while(totalUrls > 0)
        {
            this._urls.push(wrapper.readString());

            totalUrls--;
        }

        return true;
    }

    public get roomIndex(): number
    {
        return this._roomIndex;
    }

    public get message(): string
    {
        return this._message;
    }

    public get gesture(): number
    {
        return this._gesture;
    }

    public get bubble(): number
    {
        return this._bubble;
    }

    public get urls(): string[]
    {
        return this._urls;
    }

    public get chatColours(): string
    {
        return this._chatColours;
    }

    public get messageLength(): number
    {
        return this._messageLength;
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

    public get bubbleWidthOverride(): number
    {
        return this._bubbleWidthOverride;
    }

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
