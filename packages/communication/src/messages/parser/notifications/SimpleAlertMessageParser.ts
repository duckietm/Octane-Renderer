import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class SimpleAlertMessageParser implements IMessageParser
{
    private _alertMessage: string = '';
    private _titleMessage: string | null = null;

    public flush(): boolean
    {
        this._alertMessage = '';
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._alertMessage = wrapper.readString();

        if(wrapper.bytesAvailable)
        {
            this._titleMessage = wrapper.readString();
        }

        return true;
    }

    public get alertMessage(): string
    {
        return this._alertMessage;
    }

    public get titleMessage(): string | null
    {
        return this._titleMessage;
    }
}
