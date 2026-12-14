import { IConnection } from './IConnection';
import { IMessageParser } from './IMessageParser';

export interface IMessageEvent
{
    dispose(): void;
    callBack: Function | null;
    parserClass: Function | null;
    parser: IMessageParser | null;
    connection: IConnection | null;
}
