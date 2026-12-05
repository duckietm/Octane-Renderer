import { IMessageComposer } from '@octane/api';

/** Links two of the player's own teleports in the room to each other, dropping their old partners. The answer is a {@code TeleportRelinkResultEvent}. */
export class RelinkTeleportComposer implements IMessageComposer<ConstructorParameters<typeof RelinkTeleportComposer>>
{
    private _data: ConstructorParameters<typeof RelinkTeleportComposer>;

    constructor(sourceId: number, targetId: number)
    {
        this._data = [ sourceId, targetId ];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
