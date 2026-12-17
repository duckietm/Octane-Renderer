import { RoomObjectLocationCacheItem } from './RoomObjectLocationCacheItem';
import { RoomObjectSortableSpriteCacheItem } from './RoomObjectSortableSpriteCacheItem';

export class RoomObjectCacheItem
{
    private _objectId: number = 0;
    private _location: RoomObjectLocationCacheItem | null;
    private _sprites: RoomObjectSortableSpriteCacheItem | null;

    constructor(accurateZ: string)
    {
        this._location = new RoomObjectLocationCacheItem(accurateZ);
        this._sprites = new RoomObjectSortableSpriteCacheItem();
    }

    public dispose(): void
    {
        if(this._location)
        {
            this._location.dispose();

            this._location = null;
        }

        if(this._sprites)
        {
            this._sprites.dispose();

            this._sprites = null;
        }
    }

    public get objectId(): number
    {
        return this._objectId;
    }

    public set objectId(objectId: number)
    {
        this._objectId = objectId;
    }

    public get location(): RoomObjectLocationCacheItem
    {
        if(!this._location) throw new Error('RoomObjectCacheItem is disposed');

        return this._location;
    }

    public get sprites(): RoomObjectSortableSpriteCacheItem
    {
        if(!this._sprites) throw new Error('RoomObjectCacheItem is disposed');

        return this._sprites;
    }
}
