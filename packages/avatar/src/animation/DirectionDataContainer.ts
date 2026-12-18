import { IAssetAnimationDirection } from '@octane/api';

export class DirectionDataContainer
{
    private _offset: number;

    constructor(direction: IAssetAnimationDirection)
    {
        this._offset = (direction.offset ?? 0);
    }

    public get offset(): number
    {
        return this._offset;
    }
}
