import { IMessageDataWrapper, IMessageParser, IObjectData, LegacyDataType } from '@octane/api';
import { FurnitureDataParser } from '../room';
import { MarketplaceOffer } from './MarketplaceOffer';

export class MarketplaceOwnOffersParser implements IMessageParser
{
    private static MAX_LIST_LENGTH = 500;
    private _offers: MarketplaceOffer[] = [];
    private _creditsWaiting: number = 0;


    public flush(): boolean
    {
        this._offers = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._offers = [];
        this._creditsWaiting = wrapper.readInt(); // SoldPriceTotal

        const offerCount = wrapper.readInt();
        for(let i = 0; i < offerCount; i++)
        {
            const offerId = wrapper.readInt();
            const status = wrapper.readInt();
            let furniType = wrapper.readInt();

            let furniId = -1;
            let extraData = '';
            let stuffData: IObjectData | null = null;
            let productCode: string | null = null;
            let nftFurniType = 0;
            if(furniType === 1)
            {
                furniId = wrapper.readInt();
                stuffData = FurnitureDataParser.parseObjectData(wrapper);
            }
            else
            {
                if(furniType === 2)
                {
                    furniId = wrapper.readInt();
                    extraData = wrapper.readString();
                }
                else if(furniType === 3)
                {
                    furniId = wrapper.readInt();
                    const keyData = new LegacyDataType();

                    keyData.uniqueNumber = wrapper.readInt();
                    keyData.uniqueSeries = wrapper.readInt();
                    stuffData = keyData;
                    furniType = 1;
                }
                // A collectible: its product code, the furni and its kind (1 floor, 2 wall).
                else if(furniType === MarketplaceOffer.TYPE_NFT)
                {
                    productCode = wrapper.readString();
                    furniId = wrapper.readInt();
                    nftFurniType = wrapper.readInt();
                }
            }

            const price = wrapper.readInt();
            const local9 = wrapper.readInt();
            const local10 = wrapper.readInt();

            let statusTime = 0;

            // A sold (2) or expired (3) offer carries its status time, a 64-bit number sent as two halves.
            if((status === 2) || (status === 3))
            {
                const high = wrapper.readInt();
                const low = wrapper.readInt();

                statusTime = (high * 0x100000000) + (low >>> 0);
            }
            const local13 = new MarketplaceOffer(offerId, furniId, furniType, extraData, stuffData, price, status, local9, local10, -1, productCode, nftFurniType, statusTime);

            if(i < MarketplaceOwnOffersParser.MAX_LIST_LENGTH)
            {
                this._offers.push(local13);
            }
        }

        return true;
    }

    public get offers(): MarketplaceOffer[]
    {
        return this._offers;
    }

    public get creditsWaiting(): number
    {
        return this._creditsWaiting;
    }
}
