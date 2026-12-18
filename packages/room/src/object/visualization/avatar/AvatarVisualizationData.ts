import { AvatarScaleType, IAssetData, IAvatarEffectListener, IAvatarImage, IAvatarImageListener, IObjectVisualizationData } from '@octane/api';
import { GetAvatarRenderManager } from '@octane/avatar';

export class AvatarVisualizationData implements IObjectVisualizationData
{
    public initialize(asset: IAssetData | null): boolean
    {
        return true;
    }

    public dispose(): void
    {
    }

    public createAvatarImage(figure: string, size: number, gender: string | null = null, avatarListener: IAvatarImageListener | null = null, effectListener: IAvatarEffectListener | null = null): IAvatarImage
    {
        return GetAvatarRenderManager().createAvatarImage(figure, ((size > 48) ? AvatarScaleType.LARGE : AvatarScaleType.SMALL), gender, avatarListener, effectListener);
    }

    public createBlockedAvatarImage(size: number): IAvatarImage
    {
        return GetAvatarRenderManager().createPlaceholderAvatarImage((size > 48) ? AvatarScaleType.LARGE : AvatarScaleType.SMALL);
    }

    public get layerCount(): number
    {
        return 0;
    }
}
