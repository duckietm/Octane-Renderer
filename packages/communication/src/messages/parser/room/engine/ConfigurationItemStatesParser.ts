import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/**
 * Official `class_3013` (`ConfigurationItemStates`, 1508): the four room flags
 * `class_1902.onConfigurationItemStates` forwards to the room engine
 * (`setHanditemControlBlocked`, `setChooserDisabled`,
 * `setFreeFurniMovementsMode`, `setInvisibleFurni`) and, since the 12-17 build,
 * `cameraDisabled`, which it hands to the room session. Polaris always sends the
 * first four; the fifth (read and dropped, as AIR does) and `cameraDisabled`
 * are read only while bytes remain, so an older server still parses.
 */
export class ConfigurationItemStatesParser implements IMessageParser
{
    private _isHanditemControlBlocked: boolean = false;
    private _chooserDisabled: boolean = false;
    private _freeFurniMovementsEnabled: boolean = false;
    private _invisibleFurni: boolean = false;
    private _unnamedFlag: boolean = false;
    private _cameraDisabled: boolean = false;

    public flush(): boolean
    {
        this._isHanditemControlBlocked = false;
        this._chooserDisabled = false;
        this._freeFurniMovementsEnabled = false;
        this._invisibleFurni = false;
        this._unnamedFlag = false;
        this._cameraDisabled = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._isHanditemControlBlocked = wrapper.readBoolean();
        this._chooserDisabled = wrapper.readBoolean();
        this._freeFurniMovementsEnabled = wrapper.readBoolean();
        this._invisibleFurni = wrapper.readBoolean();
        // Trailing flags of the 12-17 build, each read only while bytes remain (as AIR does), so an older server parses.
        this._unnamedFlag = wrapper.bytesAvailable ? wrapper.readBoolean() : false;
        this._cameraDisabled = wrapper.bytesAvailable ? wrapper.readBoolean() : false;

        return true;
    }

    public get isHanditemControlBlocked(): boolean
    {
        return this._isHanditemControlBlocked;
    }

    public get chooserDisabled(): boolean
    {
        return this._chooserDisabled;
    }

    public get freeFurniMovementsEnabled(): boolean
    {
        return this._freeFurniMovementsEnabled;
    }

    public get invisibleFurni(): boolean
    {
        return this._invisibleFurni;
    }

    /** The fifth flag: AIR reads it and keeps nothing of it, so nothing here acts on it (Polaris sends false). */
    public get unnamedFlag(): boolean
    {
        return this._unnamedFlag;
    }

    /** AIR `cameraDisabled`: the room's camera disabler is switched on, so no photo may be taken here. */
    public get cameraDisabled(): boolean
    {
        return this._cameraDisabled;
    }
}
