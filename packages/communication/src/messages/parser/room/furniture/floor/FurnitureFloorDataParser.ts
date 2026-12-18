import { IMessageDataWrapper, IObjectData } from '@octane/api';
import { FurnitureDataParser } from '../FurnitureDataParser';

function parseLocaleFloat(value: string): number
{
    if(!value) return 0;

    return parseFloat(value.replace(',', '.'));
}

export class FurnitureFloorDataParser
{
    private _itemId: number = 0;
    private _spriteId: number = 0;
    private _spriteName: string | null = null;
    private _x: number = 0;
    private _y: number = 0;
    private _direction: number = 0;
    private _z: number = 0;
    private _stackHeight: number = 0;
    private _extra: number = 0;
    private _data: IObjectData | null = null;
    private _state: number = 0;
    private _expires: number = 0;
    private _usagePolicy: number = 0;
    private _userId: number = 0;
    private _username: string | null = null;
    private _allowStack: boolean = false;
    private _allowSit: boolean = false;
    private _allowLay: boolean = false;
    private _allowWalk: boolean = false;
    private _dimensionsX: number = 0;
    private _dimensionsY: number = 0;
    private _teleportTargetId: number = 0;

    constructor(wrapper: IMessageDataWrapper)
    {
        if(!wrapper) throw new Error('invalid_wrapper');

        this.flush();
        this.parse(wrapper);
    }

    public flush(): boolean
    {
        this._itemId = 0;
        this._spriteId = 0;
        this._spriteName = null;
        this._x = 0;
        this._y = 0;
        this._direction = 0;
        this._z = 0;
        this._stackHeight = 0;
        this._extra = 0;
        this._data = null;
        this._state = 0;
        this._expires = 0;
        this._usagePolicy = 0;
        this._userId = 0;
        this._username = null;
        this._allowStack = false;
        this._allowSit = false;
        this._allowLay = false;
        this._allowWalk = false;
        this._dimensionsX = 0;
        this._dimensionsY = 0;
        this._teleportTargetId = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._itemId = wrapper.readInt();
        this._spriteId = wrapper.readInt();
        this._x = wrapper.readInt();
        this._y = wrapper.readInt();
        this._direction = ((wrapper.readInt() % 8) * 45);
        this._z = parseLocaleFloat(wrapper.readString());
        this._stackHeight = parseLocaleFloat(wrapper.readString());
        this._extra = wrapper.readInt();
        this._data = FurnitureDataParser.parseObjectData(wrapper);
        this._state = parseFloat(this._data && this._data.getLegacyString()) || 0;
        this._expires = wrapper.readInt();
        this._usagePolicy = wrapper.readInt();
        this._userId = wrapper.readInt();
        this._allowStack = (wrapper.readInt() === 1);
        this._allowSit = (wrapper.readInt() === 1);
        this._allowLay = (wrapper.readInt() === 1);
        this._allowWalk = (wrapper.readInt() === 1);
        this._dimensionsX = wrapper.readInt();
        this._dimensionsY = wrapper.readInt();
        this._teleportTargetId = wrapper.readInt();
        this._username = null;

        if(this._spriteId < 0) this._spriteName = wrapper.readString();

        return true;
    }

    public get itemId(): number
    {
        return this._itemId;
    }

    public get spriteId(): number
    {
        return this._spriteId;
    }

    public get x(): number
    {
        return this._x;
    }

    public get y(): number
    {
        return this._y;
    }

    public get direction(): number
    {
        return this._direction;
    }

    public get z(): number
    {
        return ((isNaN(this._z)) ? 0 : this._z);
    }

    public get stackHeight(): number
    {
        return ((isNaN(this._stackHeight)) ? 0 : this._stackHeight);
    }

    public get extra(): number
    {
        return this._extra;
    }

    public get data(): IObjectData | null
    {
        return this._data;
    }

    public get state(): number
    {
        return this._state;
    }

    public get expires(): number
    {
        return this._expires;
    }

    public get usagePolicy(): number
    {
        return this._usagePolicy;
    }

    public get userId(): number
    {
        return this._userId;
    }

    public get username(): string | null
    {
        return this._username;
    }

    public get allowStack(): boolean
    {
        return this._allowStack;
    }

    public get allowSit(): boolean
    {
        return this._allowSit;
    }

    public get allowLay(): boolean
    {
        return this._allowLay;
    }

    public get allowWalk(): boolean
    {
        return this._allowWalk;
    }

    public get dimensionsX(): number
    {
        return this._dimensionsX;
    }

    public get dimensionsY(): number
    {
        return this._dimensionsY;
    }

    public get teleportTargetId(): number
    {
        return this._teleportTargetId;
    }

    public set username(username: string | null)
    {
        this._username = username;
    }

    public get spriteName(): string | null
    {
        return this._spriteName;
    }

    public set spriteName(type: string | null)
    {
        this._spriteName = type;
    }
}
