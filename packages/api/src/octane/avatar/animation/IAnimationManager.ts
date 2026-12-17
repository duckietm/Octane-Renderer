import { IAnimation } from './IAnimation';
import { IAnimationLayerData } from './IAnimationLayerData';

export interface IAnimationManager
{
    animations: Map<any, any>;
    getAnimation(name: string): IAnimation | null;
    getLayerData(name: string, layerId: number, type: string): IAnimationLayerData | null;
}
