import { IGraphicAsset } from '@octane/api';
import { GetAssetManager } from '@octane/assets';
import { TextureUtils } from '@octane/utils';
import { Matrix, Sprite, Texture, Ticker } from 'pixi.js';
import { FurnitureBBVisualization } from './FurnitureBBVisualization';
import { FurnitureBrandedImageVisualization } from './FurnitureBrandedImageVisualization';

export class FurnitureIsometricBBVisualization extends FurnitureBBVisualization
{
    private static _nextInstance = 0;

    private _needsTransform: boolean = true;
    /**
     * The skewed copy is this furni's own: every zoom or state change made a new render texture and the old one was
     * never destroyed (the collection only forgets textures added at runtime). It lives under a name of its own, as
     * two billboards of the same type and image but facing other ways overwrote each other's skew.
     */
    private _transformedTexture: Texture | null = null;
    private _transformedAssetName: string | null = null;
    private readonly _instance = ++FurnitureIsometricBBVisualization._nextInstance;

    public dispose(): void
    {
        const asset = this.asset;
        const texture = this._transformedTexture;

        if(asset && this._transformedAssetName) asset.disposeAsset(this._transformedAssetName);

        this._transformedTexture = null;
        this._transformedAssetName = null;

        super.dispose();

        // A frame later: the room canvas may still draw the sprite until its next update.
        if(texture && !texture.destroyed) Ticker.shared.addOnce(() => !texture.destroyed && texture.destroy(true));
    }

    private getTransformedAssetName(): string
    {
        return `${this._imageUrl}_iso${this._instance}_0`;
    }

    protected generateTransformedImage(texture: Texture | null, asset: IGraphicAsset | null): void
    {
        const collection = this.asset;

        if(!texture || !asset || !collection) return;

        const scale = 1.1;
        const matrix = new Matrix();
        const difference = (asset.width / texture.width);

        switch(this.direction)
        {
            case 2:
                matrix.a = difference;
                matrix.b = (-0.5 * difference);
                matrix.c = 0;
                matrix.d = (difference * scale);
                matrix.tx = 0;
                matrix.ty = ((0.5 * difference) * texture.width);
                break;
            case 0:
            case 4:
                matrix.a = difference;
                matrix.b = (0.5 * difference);
                matrix.c = 0;
                matrix.d = (difference * scale);
                matrix.tx = 0;
                matrix.ty = 0;
                break;
            default:
                matrix.a = difference;
                matrix.b = 0;
                matrix.c = 0;
                matrix.d = difference;
                matrix.tx = 0;
                matrix.ty = 0;
        }

        const sprite = new Sprite(texture);
        const newTexture = TextureUtils.createAndWriteRenderTexture((asset.width + matrix.tx), (asset.height + matrix.ty), sprite, matrix);

        if(!newTexture)
        {
            this._needsTransform = false;

            return;
        }

        const name = this.getTransformedAssetName();
        const previous = this._transformedTexture;

        if(this._transformedAssetName) collection.disposeAsset(this._transformedAssetName);
        collection.addAsset(name, newTexture, true, sprite.x, sprite.y, asset.flipH, asset.flipV);

        this._transformedTexture = newTexture;
        this._transformedAssetName = name;

        // Replaced in the same update pass that draws the new one, so nothing still shows the old copy.
        if(previous && (previous !== newTexture) && !previous.destroyed) previous.destroy(true);

        this._needsTransform = false;
    }

    protected checkAndCreateImageForCurrentState(): void
    {
        super.checkAndCreateImageForCurrentState();

        this._needsTransform = true;
    }

    protected getSpriteAssetName(scale: number, layerId: number): string
    {
        const tag = this.getLayerTag(scale, this._direction, layerId);

        if((tag === FurnitureBrandedImageVisualization.BRANDED_IMAGE) && this._imageUrl)
        {
            if(this._needsTransform) this.generateTransformedImage(GetAssetManager().getTexture(this._imageUrl), this.getAsset(super.getSpriteAssetName(scale, layerId)));

            const frame = this.getFrameNumber(scale, layerId);

            if((frame === 0) && this._transformedAssetName) return this._transformedAssetName;

            return this.getBrandedAssetName(frame);
        }

        return super.getSpriteAssetName(scale, layerId);
    }
}
