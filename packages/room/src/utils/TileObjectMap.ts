import { IRoomObject, ITileObjectMap, RoomObjectVariable } from '@octane/api';
import { OctaneLogger } from '@octane/utils';

export class TileObjectMap implements ITileObjectMap
{
    private _tileObjectMap: Map<number, Map<number, IRoomObject>>;
    private _width: number;
    private _height: number;

    constructor(width: number, height: number)
    {
        this._tileObjectMap = new Map();

        let index = 0;

        while(index < height)
        {
            this._tileObjectMap.set(index, new Map());

            index++;
        }

        this._width = width;
        this._height = height;
    }

    public clear(): void
    {
        for(const row of this._tileObjectMap.values())
        {
            if(!row) continue;

            row.clear();
        }

        // The rows stay: setObjectInTile writes only into an existing row, so dropping them left the map empty
        // for the rest of the room visit.
    }

    public populate(objects: IRoomObject[]): void
    {
        this.clear();

        for(const object of objects) this.addRoomObject(object);
    }

    public dispose(): void
    {
        this._tileObjectMap.clear();
        this._width = 0;
        this._height = 0;
    }

    // Undefined for an empty tile of the map, null off the map.
    public getObjectIntTile(x: number, y: number): IRoomObject | null | undefined
    {
        if((((x >= 0) && (x < this._width)) && (y >= 0)) && (y < this._height))
        {
            const existing = this._tileObjectMap.get(y);

            if(existing) return existing.get(x);
        }

        return null;
    }

    public setObjectInTile(x: number, y: number, object: IRoomObject): void
    {
        if(!object.isReady)
        {
            OctaneLogger.log('Assigning non initialized object to tile object map!');

            return;
        }

        if((((x >= 0) && (x < this._width)) && (y >= 0)) && (y < this._height))
        {
            const existing = this._tileObjectMap.get(y);

            if(existing) existing.set(x, object);
        }
    }

    public addRoomObject(object: IRoomObject): void
    {
        const location = object?.getLocation();

        this.forEachTile(object, (x, y) =>
        {
            const roomObject = this.getObjectIntTile(x, y);

            if((!(roomObject)) || ((!(roomObject === object)) && (roomObject.getLocation().z <= location.z)))
            {
                this.setObjectInTile(x, y, object);
            }
        });
    }

    public holdsObject(object: IRoomObject): boolean
    {
        let held = false;

        this.forEachTile(object, (x, y) =>
        {
            if(this.getObjectIntTile(x, y) === object) held = true;
        });

        return held;
    }

    /** Calls back for every tile the object covers at its current place and rotation. */
    private forEachTile(object: IRoomObject, callback: (x: number, y: number) => void): void
    {
        if(!object || !object.model || !object.isReady) return;

        const location = object.getLocation();
        const direction = object.getDirection();

        if(!location || !direction) return;

        let sizeX = object.model.getValue<number>(RoomObjectVariable.FURNITURE_SIZE_X);
        let sizeY = object.model.getValue<number>(RoomObjectVariable.FURNITURE_SIZE_Y);

        if(sizeX < 1) sizeX = 1;
        if(sizeY < 1) sizeY = 1;

        // Whole quarter turns (AIR rounds the quotient): 90 degrees is turn 1, so a turned furni swaps its sides.
        const directionNumber = Math.trunc(((Math.trunc(direction.x + 45) % 360) + 360) % 360 / 90);

        if((directionNumber === 1) || (directionNumber === 3)) [sizeX, sizeY] = [sizeY, sizeX];

        for(let y = location.y; y < (location.y + sizeY); y++)
        {
            for(let x = location.x; x < (location.x + sizeX); x++) callback(x, y);
        }
    }
}
