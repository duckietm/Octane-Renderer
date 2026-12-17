import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class AvatarEffectAddedParser implements IMessageParser
{
    private _type: number = 0;
    private _subType: number = 0;
    private _duration: number = 0;
    private _permanent: boolean = false;

    public flush(): boolean
    {
        this._type = 0;
        this._subType = 0;
        this._duration = 0;
        this._permanent = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._type = wrapper.readInt();
        this._subType = wrapper.readInt();
        this._duration = wrapper.readInt();
        this._permanent = wrapper.readBoolean();

        return true;
    }

    public get type(): number
    {
        return this._type;
    }

    public get subType(): number
    {
        return this._subType;
    }

    public get duration(): number
    {
        return this._duration;
    }

    public get isPermanent(): boolean
    {
        return this._permanent;
    }
}
