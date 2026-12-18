import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/**
 * Wired UI input result (3271): int furniId, int requestId, string inputName, int result, string value.
 * Result 0 is accepted; AIR only tests for 0 (1 reads like rejected, 2 like an error).
 */
export class WiredUIInputResultParser implements IMessageParser
{
    public static RESULT_ACCEPTED = 0;
    public static RESULT_REJECTED = 1;
    public static RESULT_ERROR = 2;

    private _furniId: number = 0;
    private _requestId: number = 0;
    private _inputName: string = '';
    private _result: number = 0;
    private _value: string = '';

    public flush(): boolean
    {
        this._furniId = 0;
        this._requestId = 0;
        this._inputName = '';
        this._result = 0;
        this._value = '';

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._furniId = wrapper.readInt();
        this._requestId = wrapper.readInt();
        this._inputName = wrapper.readString();
        this._result = wrapper.readInt();
        this._value = wrapper.readString();

        return true;
    }

    public get furniId(): number
    {
        return this._furniId;
    }

    public get requestId(): number
    {
        return this._requestId;
    }

    public get inputName(): string
    {
        return this._inputName;
    }

    public get result(): number
    {
        return this._result;
    }

    public get value(): string
    {
        return this._value;
    }

    public get accepted(): boolean
    {
        return (this._result === WiredUIInputResultParser.RESULT_ACCEPTED);
    }
}
