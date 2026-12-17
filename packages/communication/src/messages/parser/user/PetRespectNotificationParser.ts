import { IMessageDataWrapper, IMessageParser, PetType } from '@octane/api';
import { PetData } from '../inventory';

export class PetRespectNotificationParser implements IMessageParser
{
    private _respect: number = 0;
    private _petOwnerId: number = 0;
    private _petData: PetData | null = null;

    public flush(): boolean
    {
        this._respect = 0;
        this._petOwnerId = 0;
        this._petData = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._respect = wrapper.readInt();
        this._petOwnerId = wrapper.readInt();
        this._petData = new PetData(wrapper);

        return true;
    }

    public get respect(): number
    {
        return this._respect;
    }

    public get petOwnerId(): number
    {
        return this._petOwnerId;
    }

    public get petData(): PetData | null
    {
        return this._petData;
    }

    public get isTreat(): boolean
    {
        return (!!this._petData && (this._petData.typeId === PetType.MONSTERPLANT));
    }
}
