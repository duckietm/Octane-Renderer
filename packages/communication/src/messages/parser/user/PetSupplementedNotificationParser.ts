import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class PetSupplementedNotificationParser implements IMessageParser
{
    private _petId: number = 0;
    private _userId: number = 0;
    private _supplementType: number = 0;

    public flush(): boolean
    {
        this._petId = 0;
        this._userId = 0;
        this._supplementType = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._petId = wrapper.readInt();
        this._userId = wrapper.readInt();
        this._supplementType = wrapper.readInt();

        return true;
    }

    public get petId(): number
    {
        return this._petId;
    }

    public get userId(): number
    {
        return this._userId;
    }

    public get supplementType(): number
    {
        return this._supplementType;
    }
}
