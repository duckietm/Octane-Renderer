import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class PetLevelUpdateMessageParser implements IMessageParser
{
    private _roomIndex: number = -1;
    private _petId: number = -1;
    private _level: number = -1;

    flush(): boolean
    {
        this._roomIndex = -1;
        this._petId = -1;
        this._level = -1;

        return true;
    }

    parse(wrapper: IMessageDataWrapper): boolean
    {
        this._roomIndex = wrapper.readInt();
        this._petId = wrapper.readInt();
        this._level = wrapper.readInt();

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

    public get level(): number
    {
        return this._level;
    }
}
