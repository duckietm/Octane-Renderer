import { IMessageComposer } from '@octane/api';

/**
 * Official AIR inspection tab change (3978) of one variable of the inspected object. The object is named as in
 * `WiredGetVariablesForObjectComposer`; action 0 sets the value, 1 gives the object the variable, 2 takes it away.
 */
export class WiredObjectVariableChangeComposer implements IMessageComposer<ConstructorParameters<typeof WiredObjectVariableChangeComposer>>
{
    private _data: ConstructorParameters<typeof WiredObjectVariableChangeComposer>;

    constructor(type: number, objectId: number, variableId: string, value: number, action: number)
    {
        this._data = [ type, objectId, variableId, value, action ];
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

export const WIRED_OBJECT_VARIABLE_ACTION_SET = 0;
export const WIRED_OBJECT_VARIABLE_ACTION_CREATE = 1;
export const WIRED_OBJECT_VARIABLE_ACTION_DELETE = 2;
