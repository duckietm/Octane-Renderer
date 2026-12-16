import { IRoomSession } from '@octane/api';
import { RoomSessionDimmerPresetsEventPresetItem } from './RoomSessionDimmerPresetsEventPresetItem';
import { RoomSessionEvent } from './RoomSessionEvent';

export class RoomSessionDimmerPresetsEvent extends RoomSessionEvent
{
    public static ROOM_DIMMER_PRESETS: string = 'RSDPE_PRESETS';

    private _selectedPresetId: number = 0;
    private _presets: RoomSessionDimmerPresetsEventPresetItem[];

    constructor(type: string, session: IRoomSession)
    {
        super(type, session);

        this._presets = [];
    }

    public storePreset(id: number, type: number, color: number, brightness: number, keepLights: boolean = false): void
    {
        this._presets[(id - 1)] = new RoomSessionDimmerPresetsEventPresetItem(id, type, color, brightness, keepLights);
    }

    public getPreset(id: number): RoomSessionDimmerPresetsEventPresetItem | null
    {
        if((id < 0) || (id >= this._presets.length)) return null;

        return this._presets[id];
    }

    public get presetCount(): number
    {
        return this._presets.length;
    }

    public get selectedPresetId(): number
    {
        return this._selectedPresetId;
    }

    public set selectedPresetId(id: number)
    {
        this._selectedPresetId = id;
    }
}
