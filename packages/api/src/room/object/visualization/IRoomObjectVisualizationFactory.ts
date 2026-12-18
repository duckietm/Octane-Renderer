import { IAssetData } from '../../../asset';
import { IRoomObjectGraphicVisualization } from './IRoomObjectGraphicVisualization';
import { IObjectVisualizationData } from './IRoomObjectVisualizationData';

export interface IRoomObjectVisualizationFactory
{
    getVisualization(type: string): IRoomObjectGraphicVisualization | null;
    getVisualizationData(type: string, visualization: string, asset: IAssetData | null): IObjectVisualizationData | null;
}
