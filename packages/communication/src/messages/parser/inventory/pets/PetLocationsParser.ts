import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** A pet of the player that stands in a room, and that room. */
export interface PetLocationData
{
    petId: number;
    name: string;
    typeId: number;
    paletteId: number;
    color: string;
    roomId: number;
    roomName: string;
}

/** The player's pets that are placed in rooms, with the room each stands in. */
export class PetLocationsParser implements IMessageParser
{
    private _pets: PetLocationData[] = [];

    public flush(): boolean
    {
        this._pets = [];
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const count = wrapper.readInt();

        for(let i = 0; i < count; i++)
        {
            this._pets.push({
                petId: wrapper.readInt(),
                name: wrapper.readString(),
                typeId: wrapper.readInt(),
                paletteId: wrapper.readInt(),
                color: wrapper.readString(),
                roomId: wrapper.readInt(),
                roomName: wrapper.readString()
            });
        }

        return true;
    }

    public get pets(): PetLocationData[]
    {
        return this._pets;
    }
}
