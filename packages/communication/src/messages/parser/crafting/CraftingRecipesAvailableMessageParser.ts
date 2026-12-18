import { IMessageDataWrapper, IMessageParser } from '@octane/api';

export class CraftingRecipesAvailableMessageParser implements IMessageParser
{
    private _hasRecipes: boolean = false;
    private _count: number = 0;

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;
        this._count = wrapper.readInt();
        this._hasRecipes = wrapper.readBoolean();
        return true;
    }

    public flush(): boolean
    {
        this._count = 0;
        this._hasRecipes = false;
        return true;
    }

    public get count(): number
    {
        return this._count;
    }

    public get hasRecipes(): boolean
    {
        return this._hasRecipes;
    }
}
