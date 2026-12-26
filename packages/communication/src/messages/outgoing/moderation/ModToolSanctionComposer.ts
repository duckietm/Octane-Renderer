import { IMessageComposer } from '@octane/api';

export class ModToolSanctionComposer implements IMessageComposer<ConstructorParameters<typeof ModToolSanctionComposer>>
{
    private _data: ConstructorParameters<typeof ModToolSanctionComposer>;

    constructor(issueId: number, accountId: number, topicId: number)
    {
        this._data = [issueId, accountId, topicId];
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
