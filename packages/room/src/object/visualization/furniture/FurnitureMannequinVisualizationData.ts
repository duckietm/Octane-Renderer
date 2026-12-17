import { IAvatarEffectListener, IAvatarImage, IAvatarImageListener } from '@octane/api';
import { AvatarVisualizationData } from '../avatar';
import { FurnitureVisualizationData } from './FurnitureVisualizationData';

export class FurnitureMannequinVisualizationData extends FurnitureVisualizationData
{
    private _avatarData: AvatarVisualizationData;

    constructor()
    {
        super();

        this._avatarData = new AvatarVisualizationData();
    }

    public dispose(): void
    {
        super.dispose();

        this._avatarData.dispose();
    }

    public createAvatarImage(figure: string, size: number, gender: string | null = null, avatarListener: IAvatarImageListener | null = null, effectListener: IAvatarEffectListener | null = null): IAvatarImage
    {
        return this._avatarData.createAvatarImage(figure, size, gender, avatarListener, effectListener);
    }
}
