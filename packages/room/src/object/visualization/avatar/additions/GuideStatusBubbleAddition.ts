import { AvatarAction, AvatarGuideStatus, IRoomObjectSprite } from '@octane/api';
import { GetAssetManager } from '@octane/assets';
import { Texture } from 'pixi.js';
import { AvatarVisualization } from '../AvatarVisualization';
import { IAvatarAddition } from './IAvatarAddition';

export class GuideStatusBubbleAddition implements IAvatarAddition
{
    private _asset: Texture | null = null;
    private _relativeDepth: number = 0;

    constructor(
            private _id: number,
            private _visualization: AvatarVisualization | null,
            private _status: number)
    {}

    public dispose(): void
    {
        this._visualization = null;
        this._asset = null;
    }

    public update(sprite: IRoomObjectSprite | null, scale: number): void
    {
        if(!sprite) return;

        sprite.visible = true;
        sprite.relativeDepth = this._relativeDepth;
        sprite.alpha = 255;

        let additionScale = 64;
        let offsetX = 0;
        let offsetY = 0;

        this._asset = GetAssetManager().getTexture((this._status === AvatarGuideStatus.GUIDE) ? 'avatar_addition_user_guide_bubble' : 'avatar_addition_user_guide_requester_bubble');

        if(scale < 48)
        {
            offsetX = -19;
            offsetY = -80;
            additionScale = 32;
        }
        else
        {
            offsetX = -19;
            offsetY = -120;
        }

        if(this._visualization?.posture === AvatarAction.POSTURE_SIT)
        {
            offsetY += (additionScale / 2);
        }

        else if(this._visualization?.posture === AvatarAction.POSTURE_LAY)
        {
            offsetY += scale;
        }

        if(this._asset)
        {
            sprite.texture = this._asset;
            sprite.offsetX = offsetX;
            sprite.offsetY = offsetY;
            sprite.relativeDepth = (-0.02 + 0);
        }
    }

    public animate(sprite: IRoomObjectSprite | null): boolean
    {
        if(this._asset && sprite)
        {
            sprite.texture = this._asset;
        }

        return false;
    }

    public get id(): number
    {
        return this._id;
    }

    public get relativeDepth(): number
    {
        return this._relativeDepth;
    }

    public set relativeDepth(depth: number)
    {
        this._relativeDepth = depth;
    }
}
