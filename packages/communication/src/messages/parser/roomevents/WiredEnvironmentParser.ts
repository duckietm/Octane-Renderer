import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class WiredEnvironmentParser implements IMessageParser
{
    private _hasClickUserWired: boolean = false;
    private _enabledAchievements: string[] = [];
    private _listenedUIInputs: string[] = [];
    private _hasCustomInputUI: boolean = false;
    private _hasFurniContextMenu: boolean = false;

    public flush(): boolean
    {
        this._hasClickUserWired = false;
        this._enabledAchievements = [];
        this._listenedUIInputs = [];
        this._hasCustomInputUI = false;
        this._hasFurniContextMenu = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._hasClickUserWired = wrapper.readBoolean();
        this._enabledAchievements = [];
        this._listenedUIInputs = [];
        this._hasCustomInputUI = false;
        this._hasFurniContextMenu = false;

        if(!wrapper.bytesAvailable) return true;

        const totalAchievements = wrapper.readInt();

        for(let i = 0; i < totalAchievements; i++) this._enabledAchievements.push(wrapper.readString());

        // Wired UI: the full input identifiers some trigger in the room listens to, and whether the room has UI furni.
        if(!wrapper.bytesAvailable) return true;

        const totalInputs = wrapper.readInt();

        for(let i = 0; i < totalInputs; i++) this._listenedUIInputs.push(wrapper.readString());

        if(!wrapper.bytesAvailable) return true;

        this._hasCustomInputUI = wrapper.readBoolean();

        // Wired context menu: whether the room has furni-menu items (the client then sends a click on furni selection).
        if(!wrapper.bytesAvailable) return true;

        this._hasFurniContextMenu = wrapper.readBoolean();

        return true;
    }

    public get hasClickUserWired(): boolean
    {
        return this._hasClickUserWired;
    }

    public get enabledAchievements(): string[]
    {
        return this._enabledAchievements;
    }

    /** Full Wired UI input identifiers (`<prefix>.<inputName>`) that a trigger in the room listens to. */
    public get listenedUIInputs(): string[]
    {
        return this._listenedUIInputs;
    }

    /** True when the room has Wired UI furni (the client shows the safety warning). */
    public get hasCustomInputUI(): boolean
    {
        return this._hasCustomInputUI;
    }

    /** True when the room has wired context menu items for furni (menu type 0); false when the server sent no flag. */
    public get hasFurniContextMenu(): boolean
    {
        return this._hasFurniContextMenu;
    }
}
