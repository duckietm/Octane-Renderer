import { ObjectStateUpdateMessage } from './ObjectStateUpdateMessage';

export class ObjectAvatarFigureUpdateMessage extends ObjectStateUpdateMessage
{
    private _figure: string;
    private _gender: string | null;
    private _subType: string | null;
    private _isRiding: boolean;

    constructor(figure: string, gender: string | null = null, subType: string | null = null, isRiding: boolean = false)
    {
        super();

        this._figure = figure;
        this._gender = gender;
        this._subType = subType;
        this._isRiding = isRiding;
    }

    public get figure(): string
    {
        return this._figure;
    }

    public get gender(): string | null
    {
        return this._gender;
    }

    public get subType(): string | null
    {
        return this._subType;
    }

    public get isRiding(): boolean
    {
        return this._isRiding;
    }
}