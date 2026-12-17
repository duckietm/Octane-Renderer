import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class AvailabilityStatusMessageParser implements IMessageParser
{
    private _isOpen: boolean = false;
    private _onShutdown: boolean = false;
    private _isAuthenticUser: boolean = false;

    public flush(): boolean
    {
        this._isOpen = false;
        this._onShutdown = false;
        this._isAuthenticUser = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._isOpen = wrapper.readBoolean();
        this._onShutdown = wrapper.readBoolean();

        if(wrapper.bytesAvailable)
        {
            this._isAuthenticUser = wrapper.readBoolean();
        }

        return true;
    }

    public get isOpen(): boolean
    {
        return this._isOpen;
    }

    public get onShutdown(): boolean
    {
        return this._onShutdown;
    }

    public get isAuthenticUser(): boolean
    {
        return this._isAuthenticUser;
    }
}
