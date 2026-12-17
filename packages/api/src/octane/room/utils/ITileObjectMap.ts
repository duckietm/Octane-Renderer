import { IRoomObject } from '../../../room';

export interface ITileObjectMap
{
    clear(): void;
    populate(objects: IRoomObject[]): void;
    dispose(): void;
    getObjectIntTile(x: number, y: number): IRoomObject | null | undefined;
    setObjectInTile(x: number, y: number, object: IRoomObject): void;
    addRoomObject(object: IRoomObject): void;
    /** Whether a tile under the object's current place points at it. */
    holdsObject(object: IRoomObject): boolean;
}
