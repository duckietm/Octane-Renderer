import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** A room that holds some of the player's furni. */
export interface FurniRoomData
{
    roomId: number;
    roomName: string;
    ownerName: string;
    furniCount: number;
}

/** The rooms that hold the player's furni, most furni first. */
export class FurniRoomsParser implements IMessageParser
{
    private _rooms: FurniRoomData[] = [];

    public flush(): boolean
    {
        this._rooms = [];
        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const count = wrapper.readInt();

        for(let i = 0; i < count; i++)
        {
            this._rooms.push({
                roomId: wrapper.readInt(),
                roomName: wrapper.readString(),
                ownerName: wrapper.readString(),
                furniCount: wrapper.readInt()
            });
        }

        return true;
    }

    public get rooms(): FurniRoomData[]
    {
        return this._rooms;
    }
}
