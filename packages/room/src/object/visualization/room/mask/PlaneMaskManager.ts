import { IAssetPlaneMaskData, IAssetPlaneTextureBitmap, IGraphicAsset, IGraphicAssetCollection, IVector3D } from '@octane/api';
import { getHalfSizeTexture, halfSizeOffset, halfSizePadding } from '@octane/assets';
import { GetRenderer } from '@octane/utils';
import { Container, Matrix, Point, Sprite, Texture } from 'pixi.js';
import { PlaneMask } from './PlaneMask';
import { PlaneMaskVisualization } from './PlaneMaskVisualization';

export class PlaneMaskManager
{
    private _masks: Map<string, PlaneMask>;
    private _data: IAssetPlaneMaskData | null;

    constructor()
    {
        this._masks = new Map();
        this._data = null;
    }

    public get data(): IAssetPlaneMaskData | null
    {
        return this._data;
    }

    public dispose(): void
    {
        this._data = null;

        if(this._masks && this._masks.size)
        {
            for(const mask of this._masks.values())
            {
                if(!mask) continue;

                mask.dispose();
            }

            this._masks.clear();
        }
    }

    public initialize(data: IAssetPlaneMaskData): void
    {
        this._data = data;
    }

    public initializeAssetCollection(assetCollection: IGraphicAssetCollection | null): void
    {
        if(!this.data) return;

        this.parseMasks(this.data, assetCollection);
    }

    private parseMasks(maskData: IAssetPlaneMaskData, assetCollection: IGraphicAssetCollection | null): void
    {
        if(!maskData || !assetCollection) return;

        if(maskData.masks && maskData.masks.length)
        {
            let index = 0;

            while(index < maskData.masks.length)
            {
                const mask = maskData.masks[index];

                // A mask without an id cannot be looked up, and a repeated id keeps the first mask. The repeat used to
                // `continue` before the index moved on, which looped forever.
                const id = mask?.id;

                if(mask && (id !== undefined) && !this._masks.has(id))
                {

                    const newMask = new PlaneMask();

                    if(mask.visualizations && mask.visualizations.length)
                    {
                        let visualIndex = 0;

                        while(visualIndex < mask.visualizations.length)
                        {
                            const visualization = mask.visualizations[visualIndex];

                            const size = visualization?.size;

                            if(visualization && (size !== undefined))
                            {
                                const maskVisualization = newMask.createMaskVisualization(size);

                                if(maskVisualization)
                                {
                                    const assetName = this.parseMaskBitmaps(visualization.bitmaps, maskVisualization, assetCollection);

                                    // getAssetName reads a missing name as null.
                                    if(assetName !== null) newMask.setAssetName(size, assetName);
                                }
                            }

                            visualIndex++;
                        }
                    }

                    this._masks.set(id, newMask);
                }

                index++;
            }
        }
    }

    private parseMaskBitmaps(bitmaps: IAssetPlaneTextureBitmap[] | undefined, maskVisualization: PlaneMaskVisualization, assetCollection: IGraphicAssetCollection): string | null
    {
        if(!bitmaps || !bitmaps.length) return null;

        let graphicName: string | null = null;

        for(const bitmap of bitmaps)
        {
            if(!bitmap) continue;

            const assetName = bitmap.assetName;
            const asset = (assetName ? assetCollection.getAsset(assetName) : null);

            if(!assetName || !asset) continue;

            let normalMinX = PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE;
            let normalMaxX = PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE;
            let normalMinY = PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE;
            let normalMaxY = PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE;

            if(bitmap.normalMinX !== undefined) normalMinX = bitmap.normalMinX;
            if(bitmap.normalMaxX !== undefined) normalMaxX = bitmap.normalMaxX;
            if(bitmap.normalMinY !== undefined) normalMinY = bitmap.normalMinY;
            if(bitmap.normalMaxY !== undefined) normalMaxY = bitmap.normalMaxY;

            if(!asset.flipH) graphicName = assetName;

            maskVisualization.addBitmap(asset, normalMinX, normalMaxX, normalMinY, normalMaxY);
        }

        return graphicName;
    }

    public addMaskToContainer(container: Container, type: string, scale: number, normal: IVector3D | null, posX: number, posY: number): boolean
    {
        const mask = this._masks.get(type);

        if(!mask) return true;

        const asset = mask.getGraphicAsset(scale, normal);

        if(!asset) return true;

        const texture = asset.texture;

        if(!texture) return true;

        const { texture: maskTexture, matrix } = this.getMaskPlacement(asset, texture, scale, mask.getVisualizationSize(scale), posX, posY);

        const sprite = new Sprite(maskTexture);

        sprite.setFromMatrix(matrix);

        container.addChild(sprite);

        return true;
    }

    public writeMaskToTexture(targetTexture: Texture, type: string, scale: number, normal: IVector3D | null, posX: number, posY: number): boolean
    {
        const mask = this._masks.get(type);

        if(!mask) return true;

        const asset = mask.getGraphicAsset(scale, normal);

        if(!asset) return true;

        const texture = asset.texture;

        if(!texture) return true;

        const { texture: maskTexture, matrix } = this.getMaskPlacement(asset, texture, scale, mask.getVisualizationSize(scale), posX, posY);

        const sprite = new Sprite(maskTexture);

        GetRenderer()?.render({
            target: targetTexture,
            container: sprite,
            clear: false,
            transform: matrix
        });

        sprite.destroy();

        return true;
    }

    /** Where a mask is drawn; zoomed out it uses a real half-size mask on whole pixels, cut like the window furni. */
    private getMaskPlacement(asset: IGraphicAsset, assetTexture: Texture, scale: number, maskSize: number, posX: number, posY: number): { texture: Texture; matrix: Matrix }
    {
        let texture = assetTexture;
        let ratio = ((maskSize > 0) ? (scale / maskSize) : 1);
        let offsetX = (asset.offsetX * ratio);
        let offsetY = (asset.offsetY * ratio);

        if(ratio === 0.5)
        {
            const half = getHalfSizeTexture(texture, halfSizePadding(asset.offsetX), halfSizePadding(asset.offsetY));

            if(half)
            {
                texture = half;
                ratio = 1;
                offsetX = halfSizeOffset(asset.offsetX, asset.flipH);
                offsetY = halfSizeOffset(asset.offsetY, asset.flipV);
            }
        }

        const point = new Point((posX + offsetX), (posY + offsetY));

        const matrix = new Matrix();

        let xScale = ratio;
        let ySkew = ratio;
        let xSkew = 0;
        let yScale = 0;
        let tx = (point.x + xSkew);
        let ty = (point.y + yScale);

        if(asset.flipH)
        {
            xScale = -ratio;
            xSkew = (texture.width * ratio);

            tx = ((point.x + xSkew) - (texture.width * ratio));
        }

        if(asset.flipV)
        {
            ySkew = -ratio;
            yScale = (texture.height * ratio);

            ty = ((point.y + yScale) - (texture.height * ratio));
        }

        matrix.scale(xScale, ySkew);
        matrix.translate(tx, ty);

        return { texture, matrix };
    }

    public getMask(type: string): PlaneMask | null
    {
        if(!this._masks || !this._masks.size) return null;

        return this._masks.get(type) || null;
    }
}
