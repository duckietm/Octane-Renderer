import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** A group of the editor, as the group membership trigger editor lists it. */
export interface IWiredGroup
{
    groupId: number;
    name: string;
    badgeCode: string;
    primaryColor: string;
    secondaryColor: string;
    favourite: boolean;
    ownerId: number;
    hasForum: boolean;
}

/**
 * The editor's groups for the group membership trigger (AIR 973, ours 9488): a count, then per group its id, name,
 * badge, two colours, favourite flag, owner id and forum flag (AIR's layout).
 */
export class WiredGroupsParser implements IMessageParser
{
    private _groups: IWiredGroup[] = [];

    public flush(): boolean
    {
        this._groups = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const groups: IWiredGroup[] = [];
        let count = wrapper.readInt();

        while(count > 0)
        {
            groups.push({
                groupId: wrapper.readInt(),
                name: wrapper.readString(),
                badgeCode: wrapper.readString(),
                primaryColor: wrapper.readString(),
                secondaryColor: wrapper.readString(),
                favourite: wrapper.readBoolean(),
                ownerId: wrapper.readInt(),
                hasForum: wrapper.readBoolean()
            });

            count--;
        }

        this._groups = groups;

        return true;
    }

    public get groups(): IWiredGroup[]
    {
        return this._groups;
    }
}
