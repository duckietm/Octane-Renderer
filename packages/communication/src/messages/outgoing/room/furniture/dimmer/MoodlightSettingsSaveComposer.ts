import { IMessageComposer } from '@octane/api';

export class MoodlightSettingsSaveComposer implements IMessageComposer<ConstructorParameters<typeof MoodlightSettingsSaveComposer>>
{
    private _data: ConstructorParameters<typeof MoodlightSettingsSaveComposer>;

    /** `keepLights` is Flash's second, always-false flag: Polaris reads it as "keep furniture lights unchanged". */
    constructor(presetId: number, effectId: number, color: string, brightness: number, apply: boolean, keepLights: boolean = false)
    {
        this._data = [presetId, effectId, color, brightness, apply, keepLights];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
