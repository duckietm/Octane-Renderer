import { IMessageComposer } from '@octane/api';

export class AcceptGameInviteMessageComposer implements IMessageComposer<ConstructorParameters<typeof AcceptGameInviteMessageComposer>>
{
    private _data: ConstructorParameters<typeof AcceptGameInviteMessageComposer> | null;

    constructor(gameTypeId:number, inviterId:number)
    {
        this._data = [ gameTypeId, inviterId ];
    }

    dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        if(this._data === null) throw new Error('AcceptGameInviteMessageComposer is disposed');

        return this._data;
    }
}
