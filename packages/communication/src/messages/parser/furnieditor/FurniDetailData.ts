import { IMessageDataWrapper } from '@octane/api';
import { FurniItemData } from './FurniItemData';

export class FurniDetailData extends FurniItemData
{
    public allowGift: boolean | null = null;
    public allowTrade: boolean | null = null;
    public allowRecycle: boolean | null = null;
    public allowMarketplaceSell: boolean | null = null;
    public allowInventoryStack: boolean | null = null;
    public vendingIds: string | null = null;
    public customparams: string | null = null;
    public effectIdMale: number | null = null;
    public effectIdFemale: number | null = null;
    public clothingOnWalk: string | null = null;
    public multiheight: string | null = null;
    public description: string | null = null;
    public usageCount: number | null = null;

    public override parse(wrapper: IMessageDataWrapper): void
    {
        super.parse(wrapper);

        this.allowGift = wrapper.readBoolean();
        this.allowTrade = wrapper.readBoolean();
        this.allowRecycle = wrapper.readBoolean();
        this.allowMarketplaceSell = wrapper.readBoolean();
        this.allowInventoryStack = wrapper.readBoolean();
        this.vendingIds = wrapper.readString();
        this.customparams = wrapper.readString();
        this.effectIdMale = wrapper.readInt();
        this.effectIdFemale = wrapper.readInt();
        this.clothingOnWalk = wrapper.readString();
        this.multiheight = wrapper.readString();
        this.description = wrapper.readString();
        this.usageCount = wrapper.readInt();
    }
}
