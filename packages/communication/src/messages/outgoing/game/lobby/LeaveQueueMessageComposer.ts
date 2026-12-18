import { IMessageComposer } from '@octane/api';

export class LeaveQueueMessageComposer implements IMessageComposer<ConstructorParameters<typeof LeaveQueueMessageComposer>>
{
    private _data: ConstructorParameters<typeof LeaveQueueMessageComposer> | null;

    constructor(gameTypeId: number)
    {
        this._data = [ gameTypeId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('LeaveQueueMessageComposer is disposed');

        return this._data;
    }
}
