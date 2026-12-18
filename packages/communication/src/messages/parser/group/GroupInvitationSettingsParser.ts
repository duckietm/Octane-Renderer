import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** Who may invite the player to a group (groups.settings.mode.N). */
export const GroupInvitationSettingsMode = {
    FRIENDS: 0,
    RELATIONSHIP: 1,
    NOBODY: 2
} as const;

/**
 * The player's group invitation setting (AIR 3946): int resultCode (0 ok, else groups.result.N), int mode (the saved
 * mode, also after a failed save).
 */
export class GroupInvitationSettingsParser implements IMessageParser
{
    private _resultCode: number = 0;
    private _mode: number = 0;

    public flush(): boolean
    {
        this._resultCode = 0;
        this._mode = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._resultCode = wrapper.readInt();
        this._mode = wrapper.readInt();

        return true;
    }

    public get resultCode(): number
    {
        return this._resultCode;
    }

    public get mode(): number
    {
        return this._mode;
    }
}
