import { IMessageComposer } from '@octane/api';

type RoomUnitChatStylePayload = [ number, number? ];

/**
 * Saves the chat style and, as an optional second int, the chat text size (AIR chatFontSizeMode, 0-4). The size is left
 * out when not given, so the server keeps the stored one.
 */
export class RoomUnitChatStyleComposer implements IMessageComposer<RoomUnitChatStylePayload>
{
    private _data: RoomUnitChatStylePayload;

    constructor(styleId: number, fontSize?: number)
    {
        this._data = [ styleId ];

        if(fontSize !== undefined) this._data.push(fontSize);
    }

    public getMessageArray(): RoomUnitChatStylePayload
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
