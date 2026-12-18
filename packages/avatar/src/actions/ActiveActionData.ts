import { IActionDefinition, IActiveActionData } from '@octane/api';

export class ActiveActionData implements IActiveActionData
{
    private _actionType: string;
    private _actionParameter: string;
    private _definition: IActionDefinition | null;
    private _startFrame: number;
    private _overridingAction: string | null;

    constructor(action: string, parameter: string = '', startFrame: number = 0)
    {
        this._actionType = action || '';
        this._actionParameter = parameter || '';
        this._definition = null;
        this._startFrame = startFrame || 0;
        this._overridingAction = null;
    }

    public dispose(): void
    {
        this._actionType = '';
        this._actionParameter = '';
        this._definition = null;
    }

    public get id(): string
    {
        if(!this._definition) return '';

        return this._definition.id + '_' + this._actionParameter;
    }

    public get actionType(): string
    {
        return this._actionType;
    }

    public get actionParameter(): string
    {
        return this._actionParameter;
    }

    public set actionParameter(parameter: string)
    {
        this._actionParameter = parameter;
    }

    public get definition(): IActionDefinition | null
    {
        return this._definition;
    }

    public set definition(definition: IActionDefinition | null)
    {
        this._definition = definition;
    }

    public get startFrame(): number
    {
        return this._startFrame;
    }

    public get overridingAction(): string | null
    {
        return this._overridingAction;
    }

    public set overridingAction(action: string | null)
    {
        this._overridingAction = action;
    }
}
