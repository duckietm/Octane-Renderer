import { ObjectStateUpdateMessage } from './ObjectStateUpdateMessage';

export class ObjectAvatarPostureUpdateMessage extends ObjectStateUpdateMessage
{
    private _postureType: string;
    private _parameter: string | null;

    constructor(postureType: string, parameter: string | null = '')
    {
        super();

        this._postureType = postureType;
        this._parameter = parameter;
    }

    public get postureType(): string
    {
        return this._postureType;
    }

    public get parameter(): string | null
    {
        return this._parameter;
    }
}