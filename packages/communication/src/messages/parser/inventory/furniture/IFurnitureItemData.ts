import { IObjectData } from '@octane/api';

export interface IFurnitureItemData
{
    itemId: number;
    furniType: string;
    ref: number;
    spriteId: number;
    category: number;
    stuffData: IObjectData | null;
    isGroupable: boolean;
    isRecycleable: boolean;
    tradable: boolean;
    sellable: boolean;
    secondsToExpiration: number;
    flatId: number;
    slotId: string | null;
    songId: number;
    extra: number;
    rentable: boolean;
    isWallItem: boolean;
    hasRentPeriodStarted: boolean;
    expirationTimeStamp: number;
    creationDay: number;
    creationMonth: number;
    creationYear: number;
    isExternalImageFurni: boolean;
}
