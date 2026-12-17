import { IVector3D } from '../../utils';
import { IRoomObjectUpdateMessage } from '../IRoomObjectUpdateMessage';
import { IRoomObject } from './IRoomObject';
import { IRoomObjectEventHandler } from './logic';
import { IRoomObjectGraphicVisualization } from './visualization';

export interface IRoomObjectController extends IRoomObject
{
    setLocation(vector: IVector3D | null): void;
    setDirection(vector: IVector3D | null): void;
    setState(state: number, index?: number): boolean;
    setVisualization(visualization: IRoomObjectGraphicVisualization | null): void;
    setLogic(logic: IRoomObjectEventHandler | null): void;
    processUpdateMessage(message: IRoomObjectUpdateMessage): void;
    tearDown(): void;
    isReady: boolean;
    logic: IRoomObjectEventHandler | null;
}
