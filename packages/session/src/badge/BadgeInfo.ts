import { Texture } from 'pixi.js';

export class BadgeInfo
{
    // Null when the placeholder (loading_icon.png) is not loaded either.
    private _image: Texture | null;
    private _placeHolder: boolean;

    constructor(image: Texture | null, placeHolder: boolean)
    {
        this._image = image;
        this._placeHolder = placeHolder;
    }

    public get image(): Texture | null
    {
        return this._image;
    }

    public get placeHolder(): boolean
    {
        return this._placeHolder;
    }
}
