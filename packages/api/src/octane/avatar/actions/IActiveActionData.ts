import { IActionDefinition } from './IActionDefinition';

export interface IActiveActionData
{
    id: string;
    actionType: string;
    actionParameter: string;
    startFrame: number;
    definition: IActionDefinition | null;
    overridingAction: string | null;
}
