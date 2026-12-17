import { IAssetData, IAssetLogicPlanetSystem, RoomObjectVariable } from '@octane/api';
import { FurnitureLogic } from './FurnitureLogic';

export class FurniturePlanetSystemLogic extends FurnitureLogic
{
    public initialize(asset: IAssetData): void
    {
        super.initialize(asset);

        if(this.object && asset.logic)
        {
            if(asset.logic.planetSystems)
            {
                this.object.model.setValue<IAssetLogicPlanetSystem[]>(RoomObjectVariable.FURNITURE_PLANETSYSTEM_DATA, asset.logic.planetSystems);
            }
        }
    }
}
