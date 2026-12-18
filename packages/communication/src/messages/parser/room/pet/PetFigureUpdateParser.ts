import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { PetFigureDataParser } from '../../inventory';

export class PetFigureUpdateParser implements IMessageParser
{
    private _roomIndex: number = 0;
    private _petId: number = 0;
    private _figureData: PetFigureDataParser | null = null;
    private _hasSaddle: boolean = false;
    private _isRiding: boolean = false;

    public flush(): boolean
    {
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._roomIndex = wrapper.readInt();
        this._petId = wrapper.readInt();
        this._figureData = new PetFigureDataParser(wrapper);
        this._hasSaddle = wrapper.readBoolean();
        this._isRiding = wrapper.readBoolean();

        return true;
    }

    public get roomIndex(): number
    {
        return this._roomIndex;
    }

    public get petId(): number
    {
        return this._petId;
    }

    public get figureData(): PetFigureDataParser | null
    {
        return this._figureData;
    }

    public get hasSaddle(): boolean
    {
        return this._hasSaddle;
    }

    public get isRiding(): boolean
    {
        return this._isRiding;
    }
}
