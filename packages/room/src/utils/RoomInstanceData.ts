import { IFurnitureStackingHeightMap, ILegacyWallGeometry, ISelectedRoomObjectData, ITileObjectMap } from '@octane/api';
import { LegacyWallGeometry } from './LegacyWallGeometry';
import { RoomCamera } from './RoomCamera';
import { RoomCinematicCamera } from './RoomCinematicCamera';
import { RoomFurnitureData } from './RoomFurnitureData';
import { TileObjectMap } from './TileObjectMap';

export class RoomInstanceData
{
    private _roomId: number;

    private _modelName: string | null = null;
    private _legacyGeometry: ILegacyWallGeometry | null = new LegacyWallGeometry();
    private _tileObjectMap: ITileObjectMap | null = null;
    private _roomCamera: RoomCamera | null = new RoomCamera();
    private _cinematicCamera: RoomCinematicCamera | null = null;
    private _selectedObject: ISelectedRoomObjectData | null = null;
    private _placedObject: ISelectedRoomObjectData | null = null;
    private _furnitureStackingHeightMap: IFurnitureStackingHeightMap | null = null;

    private _floorStack: Map<number, RoomFurnitureData> = new Map();
    private _wallStack: Map<number, RoomFurnitureData> = new Map();
    private _mouseButtonCursorOwners: string[] = [];

    constructor(roomId: number)
    {
        this._roomId = roomId;
    }

    public dispose(): void
    {
        if(this._selectedObject)
        {
            this._selectedObject.dispose();
            this._selectedObject = null;
        }

        if(this._placedObject)
        {
            this._placedObject.dispose();
            this._placedObject = null;
        }

        if(this._furnitureStackingHeightMap)
        {
            this._furnitureStackingHeightMap.dispose();
            this._furnitureStackingHeightMap = null;
        }

        if(this._tileObjectMap)
        {
            this._tileObjectMap.dispose();
            this._tileObjectMap = null;
        }

        this._legacyGeometry = null;
        this._roomCamera = null;
        this._cinematicCamera = null;

        this._floorStack.clear();
        this._wallStack.clear();
        this._mouseButtonCursorOwners = [];
        this._modelName = null;
    }

    public setModelName(name: string | null): void
    {
        this._modelName = name;
    }

    public setSelectedObject(data: ISelectedRoomObjectData | null): void
    {
        if(this._selectedObject)
        {
            this._selectedObject.dispose();
        }

        this._selectedObject = data;
    }

    public setPlacedObject(data: ISelectedRoomObjectData | null): void
    {
        if(this._placedObject)
        {
            this._placedObject.dispose();
        }

        this._placedObject = data;
    }

    public setFurnitureStackingHeightMap(heightMap: IFurnitureStackingHeightMap | null): void
    {
        if(this._furnitureStackingHeightMap) this._furnitureStackingHeightMap.dispose();

        this._furnitureStackingHeightMap = heightMap;

        if(this._tileObjectMap) this._tileObjectMap.dispose();

        // Without a height map there is no tile map either, rather than the one just disposed.
        this._tileObjectMap = heightMap ? new TileObjectMap(heightMap.width, heightMap.height) : null;
    }

    public addPendingFurnitureFloor(data: RoomFurnitureData): void
    {
        if(!data) return;

        this._floorStack.delete(data.id);
        this._floorStack.set(data.id, data);
    }

    public removePendingFunitureFloor(id: number): RoomFurnitureData | null
    {
        const existing = this._floorStack.get(id);

        if(!existing) return null;

        this._floorStack.delete(id);

        return existing;
    }

    public getPendingFurnitureFloor(id: number): RoomFurnitureData | null
    {
        const existing = this._floorStack.get(id);

        if(!existing) return null;

        this._floorStack.delete(id);

        return existing;
    }

    /** The waiting entry of a floor item, left in the list (getPendingFurnitureFloor takes it out). */
    public peekPendingFurnitureFloor(id: number): RoomFurnitureData | null
    {
        return this._floorStack.get(id) ?? null;
    }

    public getNextPendingFurnitureFloor(): RoomFurnitureData | null
    {
        if(!this._floorStack.size) return null;

        const keys = this._floorStack.keys();

        const next = keys.next();

        if(next.done) return null;

        return this.getPendingFurnitureFloor(next.value);
    }

    public addPendingFurnitureWall(data: RoomFurnitureData): void
    {
        if(!data) return;

        this._wallStack.delete(data.id);
        this._wallStack.set(data.id, data);
    }

    public removePendingFurnitureWall(id: number): RoomFurnitureData | null
    {
        const existing = this._wallStack.get(id);

        if(!existing) return null;

        this._wallStack.delete(id);

        return existing;
    }

    public getPendingFurnitureWall(id: number): RoomFurnitureData | null
    {
        const existing = this._wallStack.get(id);

        if(!existing) return null;

        this._wallStack.delete(id);

        return existing;
    }

    /** The waiting entry of a wall item, left in the list (getPendingFurnitureWall takes it out). */
    public peekPendingFurnitureWall(id: number): RoomFurnitureData | null
    {
        return this._wallStack.get(id) ?? null;
    }

    public getNextPendingFurnitureWall(): RoomFurnitureData | null
    {
        if(!this._wallStack.size) return null;

        const keys = this._wallStack.keys();

        const next = keys.next();

        if(next.done) return null;

        return this.getPendingFurnitureWall(next.value);
    }

    public addButtonMouseCursorOwner(owner: string): boolean
    {
        const index = this._mouseButtonCursorOwners.indexOf(owner);

        if(index === -1)
        {
            this._mouseButtonCursorOwners.push(owner);

            return true;
        }

        return false;
    }

    public removeButtonMouseCursorOwner(owner: string): boolean
    {
        const index = this._mouseButtonCursorOwners.indexOf(owner);

        if(index > -1)
        {
            this._mouseButtonCursorOwners.splice(index, 1);

            return true;
        }

        return false;
    }

    public hasButtonMouseCursorOwners(): boolean
    {
        return this._mouseButtonCursorOwners.length > 0;
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    public get modelName(): string | null
    {
        return this._modelName;
    }

    public get legacyGeometry(): ILegacyWallGeometry | null
    {
        return this._legacyGeometry;
    }

    public get tileObjectMap(): ITileObjectMap | null
    {
        return this._tileObjectMap;
    }

    public get roomCamera(): RoomCamera | null
    {
        return this._roomCamera;
    }

    /** The wired cinematic camera while it drives (or zooms back) this room's canvas; null otherwise. */
    public get cinematicCamera(): RoomCinematicCamera | null
    {
        return this._cinematicCamera;
    }

    public set cinematicCamera(camera: RoomCinematicCamera | null)
    {
        this._cinematicCamera = camera;
    }

    public get selectedObject(): ISelectedRoomObjectData | null
    {
        return this._selectedObject;
    }

    public get placedObject(): ISelectedRoomObjectData | null
    {
        return this._placedObject;
    }

    public get furnitureStackingHeightMap(): IFurnitureStackingHeightMap | null
    {
        return this._furnitureStackingHeightMap;
    }
}
