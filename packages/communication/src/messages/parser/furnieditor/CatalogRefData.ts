import { IMessageDataWrapper } from '@octane/api';

export class CatalogRefData
{
    public id: number | null = null;
    public catalogName: string | null = null;
    public costCredits: number | null = null;
    public costPoints: number | null = null;
    public pointsType: number | null = null;
    public pageId: number | null = null;
    public pageName: string | null = null;

    public parse(wrapper: IMessageDataWrapper): void
    {
        this.id = wrapper.readInt();
        this.catalogName = wrapper.readString();
        this.costCredits = wrapper.readInt();
        this.costPoints = wrapper.readInt();
        this.pointsType = wrapper.readInt();
        this.pageId = wrapper.readInt();
        this.pageName = wrapper.readString();
    }
}
