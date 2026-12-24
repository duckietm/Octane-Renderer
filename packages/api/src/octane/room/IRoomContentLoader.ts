import { Texture } from 'pixi.js';
import { IGraphicAssetCollection } from '../../asset';
import { IEventDispatcher } from '../../common';
import { IRoomObject } from '../../room';
import { IFurnitureData } from '../session';
import { IPetColorResult } from './IPetColorResult';
import { IRoomContentListener } from './IRoomContentListener';

export interface IRoomContentLoader
{
    init(): Promise<void>;
    /** Starts the libraries shipped with the renderer, before the session data; shared, and never rejects. */
    preloadMandatoryLibraries(): Promise<void>;
    /** Starts the landscape library; it needs the furniture data. */
    preloadLandscape?(): Promise<void>;
    processFurnitureData(furnitureData: IFurnitureData[]): void;
	downloadAssetSync(type: string): void
    downloadAsset(type: string): Promise<void>;
    isLoaderType(type: string): boolean;
    getCollection(name: string): IGraphicAssetCollection | null;
    getPlaceholderName(type: string): string;
    getCategoryForType(type: string | null): number;
    setRoomObjectRoomId(object: IRoomObject, roomId: string): void;
    getFurnitureFloorTypeIdForName(name: string): number;
    getFurnitureFloorNameForTypeId(typeId: number): string | null;
    getFurnitureWallNameForTypeId(typeId: number, extra?: string | null): string | null;
    getFurnitureFloorColorIndex(typeId: number): number;
    getFurnitureWallColorIndex(typeId: number): number;
    getImage(name: string): HTMLImageElement | null;
    getAssetIconUrl(type: string | null, colorIndex: string): string | null;
    addAssetToCollection(collectionName: string, assetName: string, texture: Texture, override?: boolean): boolean;
    getPetNameForType(type: number): string | null;
    downloadImage(id: number, type: string, param: string, events?: IEventDispatcher | null): boolean;
    getRoomObjectAdUrl(type: string): string;
    getPetColorResult(petIndex: number, paletteIndex: number): IPetColorResult | null;
    getPetDefaultPalette(petIndex: number, layerTag: string): IPetColorResult | null;
    getPetColorResultsForTag(petIndex: number, tagName: string): IPetColorResult[];
    setIconListener(listener: IRoomContentListener): void;
    pets: { [index: string]: number };
}
