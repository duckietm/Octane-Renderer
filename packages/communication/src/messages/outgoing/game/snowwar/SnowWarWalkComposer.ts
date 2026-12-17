import { IMessageComposer } from '@octane/api';

export class SnowWarWalkComposer implements IMessageComposer<ConstructorParameters<typeof SnowWarWalkComposer>>
{
    private _data: ConstructorParameters<typeof SnowWarWalkComposer> | null;

    constructor(worldX: number, worldY: number, turn: number = 0, subturn: number = 0)
    {
        this._data = [ worldX, worldY, turn, subturn ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('SnowWarWalkComposer is disposed');

        return this._data;
    }
}
