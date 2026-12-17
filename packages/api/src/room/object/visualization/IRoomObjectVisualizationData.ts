import { IAssetData } from '../../../asset';

export interface IObjectVisualizationData
{
    initialize(asset: IAssetData | null): boolean;
    dispose(): void;
}
