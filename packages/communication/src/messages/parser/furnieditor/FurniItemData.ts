import { IMessageDataWrapper } from '@octane/api';

export class FurniItemData
{
    public id: number | null = null;
    public spriteId: number | null = null;
    public itemName: string | null = null;
    public publicName: string | null = null;
    public type: string | null = null;
    public width: number | null = null;
    public length: number | null = null;
    public stackHeight: number | null = null;
    public allowStack: boolean | null = null;
    public allowWalk: boolean | null = null;
    public allowSit: boolean | null = null;
    public allowLay: boolean | null = null;
    public interactionType: string | null = null;
    public interactionModesCount: number | null = null;

    public parse(wrapper: IMessageDataWrapper): void
    {
        this.id = wrapper.readInt();
        this.spriteId = wrapper.readInt();
        this.itemName = wrapper.readString();
        this.publicName = wrapper.readString();
        this.type = wrapper.readString();
        this.width = wrapper.readInt();
        this.length = wrapper.readInt();
        this.stackHeight = wrapper.readDouble();
        this.allowStack = wrapper.readBoolean();
        this.allowWalk = wrapper.readBoolean();
        this.allowSit = wrapper.readBoolean();
        this.allowLay = wrapper.readBoolean();
        this.interactionType = wrapper.readString();
        this.interactionModesCount = wrapper.readInt();
    }
}
