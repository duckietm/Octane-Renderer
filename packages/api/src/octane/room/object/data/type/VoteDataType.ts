import { IMessageDataWrapper } from '../../../../../communication';
import { IRoomObjectModel } from '../../../../../room';
import { RoomObjectVariable } from '../../RoomObjectVariable';
import { IObjectData } from '../IObjectData';
import { ObjectDataBase } from '../ObjectDataBase';
import { ObjectDataKey } from '../ObjectDataKey';

export class VoteDataType extends ObjectDataBase
{
    public static FORMAT_KEY = ObjectDataKey.VOTE_KEY;

    private _state: string;
    private _result: number;

    constructor()
    {
        super();

        this._state = '';
        this._result = 0;
    }

    public parseWrapper(wrapper: IMessageDataWrapper): void
    {
        if(!wrapper) return;

        this._state = wrapper.readString();
        this._result = wrapper.readInt();

        super.parseWrapper(wrapper);
    }

    // Read back from the model, as the map type does: without it a counter rebuilt from its model (its furni library
    // loaded after the room, a state change) came back with an empty state and a result of 0.
    public initializeFromRoomObjectModel(model: IRoomObjectModel): void
    {
        super.initializeFromRoomObjectModel(model);

        const data = model.getValue<{ [index: string]: string }>(RoomObjectVariable.FURNITURE_DATA);

        this._state = data?.['S'] ?? '';
        this._result = parseInt(data?.['R'] ?? '', 10) || 0;
    }

    public writeRoomObjectModel(model: IRoomObjectModel): void
    {
        super.writeRoomObjectModel(model);

        model.setValue(RoomObjectVariable.FURNITURE_DATA_FORMAT, VoteDataType.FORMAT_KEY);

        const data: { [index: string]: string } = {};

        data['S'] = this._state;
        data['R'] = this._result.toString();

        model.setValue(RoomObjectVariable.FURNITURE_DATA, data);
    }

    public getLegacyString(): string
    {
        return this._state;
    }

    public compare(data: IObjectData): boolean
    {
        return true;
    }

    public setString(state: string): void
    {
        this._state = state;
    }

    public get result(): number
    {
        return this._result;
    }
}
