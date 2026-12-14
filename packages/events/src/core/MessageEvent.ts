import { IConnection, IMessageEvent, IMessageParser } from '@octane/api';

export class MessageEvent implements IMessageEvent
{
    private _callBack: Function | null;
    private _parserClass: Function | null;
    private _parser: IMessageParser | null;
    private _connection: IConnection | null;

    constructor(callBack: Function, parser: { new(): IMessageParser })
    {
        this._callBack = callBack;
        this._parserClass = parser;
        this._parser = null;
        this._connection = null;
    }

    public dispose(): void
    {
        this._callBack = null;
        this._parserClass = null;
        this._parser = null;
        this._connection = null;
    }

    public get callBack(): Function | null
    {
        return this._callBack;
    }

    public get parserClass(): Function | null
    {
        return this._parserClass;
    }

    public get parser(): IMessageParser | null
    {
        return this._parser;
    }

    public set parser(parser: IMessageParser | null)
    {
        this._parser = parser;
    }

    public get connection(): IConnection | null
    {
        return this._connection;
    }

    public set connection(connection: IConnection | null)
    {
        this._connection = connection;
    }
}
