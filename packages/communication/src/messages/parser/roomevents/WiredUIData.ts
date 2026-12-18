import { IMessageDataWrapper } from '@octane/api';
import { Short } from '../../../codec/Short';

/** Official AIR Wired UI window types (`WiredUIData` statics). Type 4 does not exist in AIR. */
export const WiredUIType = {
    NOTIFICATION: 0,
    WARNING: 1,
    CONFIRMATION: 2,
    KEYBOARD: 3,
    CUTSCENE: 5
} as const;

/** One option of a cutscene window (AIR `WiredUICutsceneOptionData`). */
export interface IWiredUICutsceneOption
{
    id: string;
    text: string;
}

/** One value of the wire array the update configuration composer sends. */
export type WiredUIMessageValue = number | string | boolean | Short;

export const WIRED_UI_DEFAULT_KEYS: readonly number[] = [ 37, 38, 39, 40, 32 ];

/**
 * A UI furni's window configuration (AIR `WiredUIData`), the same layout in the configuration (9486 in, 2196 out)
 * and show (1271) packets: int furniId, SHORT type, string windowGroup, string title, then per type
 * 0: body, primary label; 1: body, primary label, bool hasSecondary, [secondary label];
 * 2: body, primary label, secondary label; 3: int n, int keyCode * n, bool bindWasd, bool repeatTrigger;
 * 5: identifier, int n, (option id, option text) * n; any other type nothing more.
 */
export class WiredUIData
{
    public furniId: number = 0;
    public type: number = WiredUIType.NOTIFICATION;
    public windowGroup: string = '';
    public title: string = '';
    public body: string = '';
    public primaryLabel: string = '';
    public secondaryLabel: string = '';
    public hasSecondary: boolean = false;
    public keys: number[] = [ ...WIRED_UI_DEFAULT_KEYS ];
    public bindWasd: boolean = true;
    public repeatTrigger: boolean = true;
    public identifier: string = '';
    public options: IWiredUICutsceneOption[] = [];

    /** AIR `WiredUIController.isSupported`: types 0..3 and 5. */
    public static isSupportedType(type: number): boolean
    {
        return ((type >= WiredUIType.NOTIFICATION) && (type <= WiredUIType.KEYBOARD)) || (type === WiredUIType.CUTSCENE);
    }

    public static read(wrapper: IMessageDataWrapper): WiredUIData
    {
        const data = new WiredUIData();

        data.furniId = wrapper.readInt();
        data.type = wrapper.readShort();
        data.windowGroup = wrapper.readString();
        data.title = wrapper.readString();
        data.secondaryLabel = '';
        data.hasSecondary = false;

        switch(data.type)
        {
            case WiredUIType.NOTIFICATION:
                data.body = wrapper.readString();
                data.primaryLabel = wrapper.readString();
                break;
            case WiredUIType.WARNING:
                data.body = wrapper.readString();
                data.primaryLabel = wrapper.readString();
                data.hasSecondary = wrapper.readBoolean();

                if(data.hasSecondary) data.secondaryLabel = wrapper.readString();
                break;
            case WiredUIType.CONFIRMATION:
                data.body = wrapper.readString();
                data.primaryLabel = wrapper.readString();
                data.secondaryLabel = wrapper.readString();
                data.hasSecondary = true;
                break;
            case WiredUIType.KEYBOARD:
            {
                const keys: number[] = [];
                let count = wrapper.readInt();

                while(count > 0)
                {
                    keys.push(wrapper.readInt());
                    count--;
                }

                data.keys = keys;
                data.bindWasd = wrapper.readBoolean();
                data.repeatTrigger = wrapper.readBoolean();
                break;
            }
            case WiredUIType.CUTSCENE:
            {
                data.identifier = wrapper.readString();

                const options: IWiredUICutsceneOption[] = [];
                let count = wrapper.readInt();

                while(count > 0)
                {
                    const id = wrapper.readString();

                    options.push({ id, text: wrapper.readString() });
                    count--;
                }

                data.options = options;
                break;
            }
        }

        return data;
    }

    /** The prefix of this window's full input identifiers (`<prefix>.<inputName>`). */
    public get inputPrefix(): string
    {
        switch(this.type)
        {
            case WiredUIType.NOTIFICATION: return 'notification';
            case WiredUIType.WARNING: return 'warning';
            case WiredUIType.CONFIRMATION: return 'confirmation';
            case WiredUIType.KEYBOARD: return 'keyboard';
            case WiredUIType.CUTSCENE: return `cutscene.${ this.identifier }`;
        }

        return '';
    }

    /** The input name of a cutscene option: its id, or its 1-based position when the id is empty. */
    public optionInputName(index: number): string
    {
        const option = this.options[index];

        if(option && option.id.length) return option.id;

        return String(index + 1);
    }

    /** The wire array, the same layout as `read`. */
    public toMessageArray(): WiredUIMessageValue[]
    {
        const values: WiredUIMessageValue[] = [ this.furniId, new Short(this.type), this.windowGroup, this.title ];

        switch(this.type)
        {
            case WiredUIType.NOTIFICATION:
                values.push(this.body, this.primaryLabel);
                break;
            case WiredUIType.WARNING:
                values.push(this.body, this.primaryLabel, this.hasSecondary);

                if(this.hasSecondary) values.push(this.secondaryLabel);
                break;
            case WiredUIType.CONFIRMATION:
                values.push(this.body, this.primaryLabel, this.secondaryLabel);
                break;
            case WiredUIType.KEYBOARD:
                values.push(this.keys.length, ...this.keys, this.bindWasd, this.repeatTrigger);
                break;
            case WiredUIType.CUTSCENE:
                values.push(this.identifier, this.options.length);

                for(const option of this.options) values.push(option.id, option.text);
                break;
        }

        return values;
    }
}
