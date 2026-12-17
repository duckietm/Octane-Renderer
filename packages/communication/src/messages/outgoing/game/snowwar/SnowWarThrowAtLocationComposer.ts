import { IMessageComposer } from '@octane/api';

export class SnowWarThrowAtLocationComposer implements IMessageComposer<ConstructorParameters<typeof SnowWarThrowAtLocationComposer>>
{
    private _data: ConstructorParameters<typeof SnowWarThrowAtLocationComposer> | null;

    constructor(worldX: number, worldY: number, trajectory: number, turn: number = 0, subturn: number = 0)
    {
        this._data = [ worldX, worldY, trajectory, turn, subturn ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('SnowWarThrowAtLocationComposer is disposed');

        return this._data;
    }
}
