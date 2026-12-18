import { TextureUtils } from '@octane/utils';
import { Container, Sprite, Text, TextStyle, Texture } from 'pixi.js';

export class ExperienceData
{
    private _sprite: Sprite | null;
    private _texture: Texture | null = null;
    private _amount: number = -1;
    private _alpha: number = 0;

    constructor(texture: Texture)
    {
        this._sprite = new Sprite(texture);
    }

    public renderBubble(amount: number): Texture | null
    {
        if(!this._sprite) return null;

        if((this._amount === amount) && this._texture) return this._texture;

        this._amount = amount;

        const container = new Container();

        container.addChild(this._sprite);

        const text = new Text({
            text: ('+' + amount),
            style: new TextStyle({
                fontFamily: 'Arial',
                fontSize: 9,
                fill: 0xFFFFFF,
                align: 'center'
            })
        });

        text.anchor.x = 0.5;

        text.x = (this._sprite.width / 2);
        text.y = 19;

        container.addChild(text);

        if(!this._texture)
        {
            this._texture = TextureUtils.generateTexture(container);
        }
        else
        {
            TextureUtils.writeToTexture(container, this._texture, true);
        }

        container.removeChild(this._sprite);
        container.destroy({ children: true, style: true });

        return this._texture;
    }

    public dispose(): void
    {
        if(this._sprite)
        {
            this._sprite.destroy();
            this._sprite = null;
        }

        if(this._texture)
        {
            this._texture.destroy(true);
            this._texture = null;
        }
    }

    public get amount(): number
    {
        return this._amount;
    }

    public set amount(amount: number)
    {
        this._amount = amount;
    }

    public get alpha(): number
    {
        return this._alpha;
    }

    public set alpha(alpha: number)
    {
        this._alpha = alpha;
    }
}
