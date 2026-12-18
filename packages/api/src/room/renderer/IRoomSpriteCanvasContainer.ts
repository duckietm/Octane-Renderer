import { IRoomObject } from '../object';

export interface IRoomSpriteCanvasContainer
{
    getRoomObject(instanceId: number): IRoomObject | null;
    objects: Map<number, IRoomObject>;
    roomObjectVariableAccurateZ: string;
}
