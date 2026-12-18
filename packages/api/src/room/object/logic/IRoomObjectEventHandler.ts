import { IEventDispatcher } from '../../../common';
import { IRoomObjectUpdateMessage } from '../../IRoomObjectUpdateMessage';
import { IRoomObjectController } from '../IRoomObjectController';
import { IRoomObjectMouseHandler } from './IRoomObjectMouseHandler';

export interface IRoomObjectEventHandler extends IRoomObjectMouseHandler
{
    initialize(data: unknown): void;
    dispose(): void;
    update(totalTimeRunning: number): void;
    processUpdateMessage(message: IRoomObjectUpdateMessage): void;
    getEventTypes(): string[];
    useObject(): void;
    setObject(object: IRoomObjectController | null): void;
    tearDown(): void;
    object: IRoomObjectController | null;
    eventDispatcher: IEventDispatcher | null;
    widget: string | null;
    contextMenu: string | null;
}
