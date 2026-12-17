import { IMessageDataWrapper } from '@octane/api';

export class SellablePetPaletteData
{
    private _type: number = -1;
    private _breedId: number = -1;
    private _paletteId: number = -1;
    private _sellable: boolean = false;
    private _rare: boolean = false;
    private _clubOnly: boolean = false;

    constructor(wrapper: IMessageDataWrapper)
    {
        if(!wrapper) throw new Error('invalid_wrapper');

        this.flush();
        this.parse(wrapper);
    }

    public flush(): boolean
    {
        this._type = -1;
        this._breedId = -1;
        this._paletteId = -1;
        this._sellable = false;
        this._rare = false;
        this._clubOnly = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._type = wrapper.readInt();
        this._breedId = wrapper.readInt();
        this._paletteId = wrapper.readInt();
        this._sellable = wrapper.readBoolean();
        this._rare = wrapper.readBoolean();
        this._clubOnly = wrapper.readBoolean();

        return true;
    }

    public get type(): number
    {
        return this._type;
    }

    public get breedId(): number
    {
        return this._breedId;
    }

    public get paletteId(): number
    {
        return this._paletteId;
    }

    public get sellable(): boolean
    {
        return this._sellable;
    }

    public get rare(): boolean
    {
        return this._rare;
    }

    public get clubOnly(): boolean
    {
        return this._clubOnly;
    }
}
