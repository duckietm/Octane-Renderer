import { IMessageDataWrapper } from '@octane/api';

export class SnowWarSubturnEventData
{
    public static EVENT_TYPE_AVATAR_MOVE = 2;
    public static EVENT_TYPE_CREATE_SNOWBALL = 3;
    public static EVENT_TYPE_LAUNCH_SNOWBALL = 4;
    public static EVENT_TYPE_HIT = 5;
    public static EVENT_TYPE_MACHINE_ADD_SNOWBALL = 11;
    public static EVENT_TYPE_MACHINE_TRANSFER_SNOWBALL = 12;
    public static EVENT_TYPE_DELETE_OBJECT = 8;
    public static EVENT_TYPE_STUN = 9;
    public static EVENT_TYPE_RAY_GUN_BURST = 10;
    public static EVENT_TYPE_TREE_HIT = 13;
    // Cooperative "Snowman defence" mode.
    public static EVENT_TYPE_PVE_STATUS = 14;
    public static EVENT_TYPE_PVE_BOT_SPAWN = 15;
    public static EVENT_TYPE_PVE_BOT_REMOVED = 16;

    private _eventType: number;
    private _objectId: number = -1;
    private _throwerObjectId: number = -1;
    private _targetObjectId: number = -1;
    private _targetX: number = 0;
    private _targetY: number = 0;
    private _trajectory: number = 0;
    private _direction: number = 0;
    private _machineObjectId: number = -1;
    private _avatarObjectId: number = -1;
    private _height: number = 0;
    private _state: number = 0;

    // cooperative mode: snowman status
    private _hitPoints: number = 0;
    private _maxHitPoints: number = 0;
    private _wave: number = 0;
    private _totalWaves: number = 0;
    private _enemiesRemaining: number = 0;
    private _outcome: number = 0;

    // cooperative mode: a bot entering the arena
    private _userId: number = 0;
    private _teamId: number = 0;
    private _rotation: number = 0;
    private _health: number = 0;
    private _snowballCount: number = 0;
    private _name: string = '';
    private _figure: string = '';
    private _gender: string = '';

    constructor(wrapper: IMessageDataWrapper)
    {
        this._eventType = wrapper.readInt();

        switch(this._eventType)
        {
            case SnowWarSubturnEventData.EVENT_TYPE_AVATAR_MOVE:
                this._objectId = wrapper.readInt();
                this._targetX = wrapper.readInt();
                this._targetY = wrapper.readInt();
                break;
            case SnowWarSubturnEventData.EVENT_TYPE_CREATE_SNOWBALL:
                this._objectId = wrapper.readInt();
                break;
            case SnowWarSubturnEventData.EVENT_TYPE_LAUNCH_SNOWBALL:
            case SnowWarSubturnEventData.EVENT_TYPE_RAY_GUN_BURST:
                this._objectId = wrapper.readInt();
                this._throwerObjectId = wrapper.readInt();
                this._targetX = wrapper.readInt();
                this._targetY = wrapper.readInt();
                this._trajectory = wrapper.readInt();
                break;
            case SnowWarSubturnEventData.EVENT_TYPE_HIT:
                this._throwerObjectId = wrapper.readInt();
                this._targetObjectId = wrapper.readInt();
                this._direction = wrapper.readInt();
                break;
            case SnowWarSubturnEventData.EVENT_TYPE_MACHINE_ADD_SNOWBALL:
                this._machineObjectId = wrapper.readInt();
                break;
            case SnowWarSubturnEventData.EVENT_TYPE_MACHINE_TRANSFER_SNOWBALL:
                this._avatarObjectId = wrapper.readInt();
                this._machineObjectId = wrapper.readInt();
                break;
            case SnowWarSubturnEventData.EVENT_TYPE_DELETE_OBJECT:
                this._objectId = wrapper.readInt();
                this._targetX = wrapper.readInt();
                this._targetY = wrapper.readInt();
                this._height = wrapper.readInt();
                this._trajectory = wrapper.readInt();
                break;
            case SnowWarSubturnEventData.EVENT_TYPE_STUN:
                this._targetObjectId = wrapper.readInt();
                this._throwerObjectId = wrapper.readInt();
                this._direction = wrapper.readInt();
                break;
            case SnowWarSubturnEventData.EVENT_TYPE_TREE_HIT:
                this._targetX = wrapper.readInt();
                this._targetY = wrapper.readInt();
                this._state = wrapper.readInt();
                break;
            case SnowWarSubturnEventData.EVENT_TYPE_PVE_STATUS:
                this._hitPoints = wrapper.readInt();
                this._maxHitPoints = wrapper.readInt();
                this._wave = wrapper.readInt();
                this._totalWaves = wrapper.readInt();
                this._enemiesRemaining = wrapper.readInt();
                this._outcome = wrapper.readInt();
                break;
            case SnowWarSubturnEventData.EVENT_TYPE_PVE_BOT_SPAWN:
                this._objectId = wrapper.readInt();
                this._userId = wrapper.readInt();
                this._teamId = wrapper.readInt();
                this._targetX = wrapper.readInt();
                this._targetY = wrapper.readInt();
                this._rotation = wrapper.readInt();
                this._health = wrapper.readInt();
                this._snowballCount = wrapper.readInt();
                this._name = wrapper.readString();
                this._figure = wrapper.readString();
                this._gender = wrapper.readString();
                break;
            case SnowWarSubturnEventData.EVENT_TYPE_PVE_BOT_REMOVED:
                this._objectId = wrapper.readInt();
                break;
        }
    }

    public get eventType(): number
    {
        return this._eventType;
    }

    public get objectId(): number
    {
        return this._objectId;
    }

    public get throwerObjectId(): number
    {
        return this._throwerObjectId;
    }

    public get targetObjectId(): number
    {
        return this._targetObjectId;
    }

    public get targetX(): number
    {
        return this._targetX;
    }

    public get targetY(): number
    {
        return this._targetY;
    }

    public get trajectory(): number
    {
        return this._trajectory;
    }

    public get direction(): number
    {
        return this._direction;
    }

    public get machineObjectId(): number
    {
        return this._machineObjectId;
    }

    public get avatarObjectId(): number
    {
        return this._avatarObjectId;
    }

    public get height(): number
    {
        return this._height;
    }

    public get state(): number
    {
        return this._state;
    }

    public get hitPoints(): number
    {
        return this._hitPoints;
    }

    public get maxHitPoints(): number
    {
        return this._maxHitPoints;
    }

    public get wave(): number
    {
        return this._wave;
    }

    public get totalWaves(): number
    {
        return this._totalWaves;
    }

    public get enemiesRemaining(): number
    {
        return this._enemiesRemaining;
    }

    /** 0 = still playing, 1 = snowman defended, 2 = snowman fell. */
    public get outcome(): number
    {
        return this._outcome;
    }

    public get userId(): number
    {
        return this._userId;
    }

    public get teamId(): number
    {
        return this._teamId;
    }

    public get rotation(): number
    {
        return this._rotation;
    }

    public get health(): number
    {
        return this._health;
    }

    public get snowballCount(): number
    {
        return this._snowballCount;
    }

    public get name(): string
    {
        return this._name;
    }

    public get figure(): string
    {
        return this._figure;
    }

    public get gender(): string
    {
        return this._gender;
    }
}
