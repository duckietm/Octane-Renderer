import { IMessageComposer } from '@octane/api';

export class CatalogAdminSavePageImagesComposer implements IMessageComposer<ConstructorParameters<typeof CatalogAdminSavePageImagesComposer>>
{
    private _data: ConstructorParameters<typeof CatalogAdminSavePageImagesComposer> | null;

    constructor(
        pageId: number,
        headerImage: string,
        teaserImage: string,
        catalogType: string = 'NORMAL',
        draftVersionId: number = 0,
        expectedRevision: number = 0,
        lockToken: string = '',
        summary: string = '',
        operationId: string = '')
    {
        this._data = [ pageId, headerImage, teaserImage, catalogType, draftVersionId, expectedRevision, lockToken, summary, operationId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('CatalogAdminSavePageImagesComposer is disposed');

        return this._data;
    }
}
