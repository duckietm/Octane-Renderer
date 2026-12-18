import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomUnitInfoParser implements IMessageParser
{
    private _unitId: number = 0;
    private _figure: string = '';
    private _gender: string = 'M';
    private _motto: string = '';
    private _achievementScore: number = 0;
    private _backgroundId: number = 0;
    private _standId: number = 0;
    private _overlayId: number = 0;
    private _cardBackgroundId: number = 0;
    private _borderId: number = 0;
    private _nickIcon: string = '';
    private _prefixText: string = '';
    private _prefixColor: string = '';
    private _prefixIcon: string = '';
    private _prefixEffect: string = '';
    private _prefixFont: string = '';
    private _displayOrder: string = 'icon-prefix-name';
    private _avatarDirection: number = 2;
    private _avatarOffsetX: number = 0;
    private _avatarOffsetY: number = 0;

    public flush(): boolean
    {
        this._unitId = 0;
        this._figure = '';
        this._gender = 'M';
        this._motto = '';
        this._achievementScore = 0;
        this._backgroundId = 0;
        this._standId = 0;
        this._overlayId = 0;
        this._cardBackgroundId = 0;
        this._borderId = 0;
        this._nickIcon = '';
        this._prefixText = '';
        this._prefixColor = '';
        this._prefixIcon = '';
        this._prefixEffect = '';
        this._prefixFont = '';
        this._displayOrder = 'icon-prefix-name';
        this._avatarDirection = 2;
        this._avatarOffsetX = 0;
        this._avatarOffsetY = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._unitId = wrapper.readInt();
        this._figure = wrapper.readString();
        this._gender = wrapper.readString().toLocaleUpperCase();
        this._motto = wrapper.readString();
        this._achievementScore = wrapper.readInt();
        this._backgroundId = wrapper.readInt();
        this._standId = wrapper.readInt();
        this._overlayId = wrapper.readInt();
        this._cardBackgroundId = (wrapper.bytesAvailable ? wrapper.readInt() : 0);
        this._nickIcon = (wrapper.bytesAvailable ? wrapper.readString() : '');
        this._prefixText = (wrapper.bytesAvailable ? wrapper.readString() : '');
        this._prefixColor = (wrapper.bytesAvailable ? wrapper.readString() : '');
        this._prefixIcon = (wrapper.bytesAvailable ? wrapper.readString() : '');
        this._prefixEffect = (wrapper.bytesAvailable ? wrapper.readString() : '');
        this._prefixFont = (wrapper.bytesAvailable ? wrapper.readString() : '');
        this._displayOrder = (wrapper.bytesAvailable ? wrapper.readString() : 'icon-prefix-name');
        this._borderId = (wrapper.bytesAvailable ? wrapper.readInt() : 0);

        // The avatar's pose in the profile picture: direction, offset x, offset y (2, 0, 0 from an older server).
        // Read like the fields above, one guard each, so the packet stays a verified contract with the emulator.
        this._avatarDirection = (wrapper.bytesAvailable ? wrapper.readInt() : 2);
        this._avatarOffsetX = (wrapper.bytesAvailable ? wrapper.readInt() : 0);
        this._avatarOffsetY = (wrapper.bytesAvailable ? wrapper.readInt() : 0);

        return true;
    }

    public get unitId(): number
    {
        return this._unitId;
    }

    public get figure(): string
    {
        return this._figure;
    }

    public get gender(): string
    {
        return this._gender;
    }

    public get motto(): string
    {
        return this._motto;
    }

    public get achievementScore(): number
    {
        return this._achievementScore;
    }

    public get backgroundId(): number
    {
        return this._backgroundId;
    }

    public get standId(): number
    {
        return this._standId;
    }

    public get overlayId(): number
    {
        return this._overlayId;
    }

    public get cardBackgroundId(): number
    {
        return this._cardBackgroundId;
    }

    public get borderId(): number
    {
        return this._borderId;
    }

    public get nickIcon(): string
    {
        return this._nickIcon;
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

    public get displayOrder(): string
    {
        return this._displayOrder;
    }

    public get avatarDirection(): number
    {
        return this._avatarDirection;
    }

    public get avatarOffsetX(): number
    {
        return this._avatarOffsetX;
    }

    public get avatarOffsetY(): number
    {
        return this._avatarOffsetY;
    }
}
