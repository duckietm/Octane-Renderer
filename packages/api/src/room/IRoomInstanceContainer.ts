import { IRoomObjectManager } from './IRoomObjectManager';
import { IRoomObject } from './object';

export interface IRoomInstanceContainer
{
    createRoomObjectAndInitalize(roomId: string, objectId: number, type: string, category: number): IRoomObject | null;
    createRoomObjectManager(category: number): IRoomObjectManager;
}
