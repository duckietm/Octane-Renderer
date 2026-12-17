import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class RoomPaintParser implements IMessageParser
{
    private _floorType: string | null = null;
    private _wallType: string | null = null;
    private _landscapeType: string | null = null;
    private _landscapeAnimation: string | null = null;

    public flush(): boolean
    {
        this._floorType = null;
        this._wallType = null;
        this._landscapeType = null;
        this._landscapeAnimation = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const type = wrapper.readString();
        const value = wrapper.readString();

        switch(type)
        {
            case 'floor':
                this._floorType = value;
                break;
            case 'wallpaper':
                this._wallType = value;
                break;
            case 'landscape':
                this._landscapeType = value;
                break;
            case 'landscapeanim':
                this._landscapeAnimation = value;
                break;
        }

        return true;
    }

    public get floorType(): string | null
    {
        return this._floorType;
    }

    public get wallType(): string | null
    {
        return this._wallType;
    }

    public get landscapeType(): string | null
    {
        return this._landscapeType;
    }

    public get landscapeAnimation(): string | null
    {
        return this._landscapeAnimation;
    }
}
