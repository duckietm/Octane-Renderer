import { IRoomObjectSprite } from '@octane/api';
import { AvatarVisualization } from '../AvatarVisualization';
import { IExpressionAddition } from './IExpressionAddition';

export class ExpressionAddition implements IExpressionAddition
{
    constructor(
        private _id: number,
        private _type: number,
        private _visualization: AvatarVisualization | null)
    {}

    public dispose(): void
    {
        this._visualization = null;
    }

    public update(sprite: IRoomObjectSprite | null, scale: number): void
    {
        return;
    }

    public animate(sprite: IRoomObjectSprite | null): boolean
    {
        return false;
    }

    public get id(): number
    {
        return this._id;
    }

    public get type(): number
    {
        return this._type;
    }

    public get visualization(): AvatarVisualization | null
    {
        return this._visualization;
    }
}
