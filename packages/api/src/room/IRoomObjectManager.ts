import { IAdvancedMap } from '../utils';
import { IRoomObjectController } from './object';

export interface IRoomObjectManager
{
    dispose(): void;
    getObject(id: number): IRoomObjectController | null;
    getObjectByIndex(index: number): IRoomObjectController | null;
    createObject(id: number, stateCount: number, type: string): IRoomObjectController | null;
    removeObject(id: number): void;
    removeAllObjects(): void;
    objects: IAdvancedMap<number, IRoomObjectController>;
    totalObjects: number;
}
