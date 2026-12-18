import { RoomObjectVariable } from '@octane/api';
import { FurnitureAnimatedVisualization } from '../furniture';

export class TileCursorVisualization extends FurnitureAnimatedVisualization
{
    private _tileHeight: number;

    constructor()
    {
        super();

        this._tileHeight = 0;
    }

    protected get pushesWindowReflection(): boolean
    {
        return false;
    }

    protected getLayerYOffset(scale: number, direction: number, layerId: number): number
    {
        const object = this.object;

        if((layerId === 1) && object)
        {
            this._tileHeight = object.model.getValue<number>(RoomObjectVariable.TILE_CURSOR_HEIGHT);

            return -(this._tileHeight) * 32; // 32 = scale / 2
        }

        return super.getLayerYOffset(scale, direction, layerId);
    }
}
