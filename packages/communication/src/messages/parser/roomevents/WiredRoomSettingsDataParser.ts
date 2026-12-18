import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class WiredRoomSettingsDataParser implements IMessageParser
{
    private _roomId: number = 0;
    private _inspectMask: number = 0;
    private _modifyMask: number = 0;
    private _canInspect: boolean = false;
    private _canModify: boolean = false;
    private _canManageSettings: boolean = false;
    private _timezone: string = '';

    public flush(): boolean
    {
        this._roomId = 0;
        this._inspectMask = 0;
        this._modifyMask = 0;
        this._canInspect = false;
        this._canModify = false;
        this._canManageSettings = false;
        this._timezone = '';

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._roomId = wrapper.readInt();
        this._inspectMask = wrapper.readInt();
        this._modifyMask = wrapper.readInt();
        this._canInspect = wrapper.readBoolean();
        this._canModify = wrapper.readBoolean();
        this._canManageSettings = wrapper.readBoolean();
        this._timezone = wrapper.bytesAvailable ? wrapper.readString() : '';

        return true;
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    public get inspectMask(): number
    {
        return this._inspectMask;
    }

    public get modifyMask(): number
    {
        return this._modifyMask;
    }

    public get canInspect(): boolean
    {
        return this._canInspect;
    }

    public get canModify(): boolean
    {
        return this._canModify;
    }

    public get canManageSettings(): boolean
    {
        return this._canManageSettings;
    }

    /** Timezone picked in the AIR 13 wired settings tab; empty means the hotel default. */
    public get timezone(): string
    {
        return this._timezone;
    }
}
