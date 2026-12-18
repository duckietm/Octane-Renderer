import { IMessageComposer } from '@octane/api';

/**
 * A click on a wired context menu row (AIR 1390): boolean isUnit (true = room unit, false = furni), int target (the
 * unit's room index, or the furni id: positive floor, negative wall) and int itemId (the row's item id).
 */
export class WiredContextMenuClickComposer implements IMessageComposer<[boolean, number, number]>
{
    private _data: [boolean, number, number] | null;

    constructor(isUnit: boolean, target: number, itemId: number)
    {
        this._data = [ isUnit, target, itemId ];
    }

    public getMessageArray(): [boolean, number, number]
    {
        if(this._data === null) throw new Error('WiredContextMenuClickComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
