import { IAdvancedMap, IMessageDataWrapper, IMessageParser } from '@octane/api';
import { AdvancedMap } from '@octane/utils';
import { RelationshipStatusInfo } from './RelationshipStatusInfo';

export class RelationshipStatusInfoMessageParser implements IMessageParser
{
    private _userId: number = 0;
    private _relationshipStatusMap: IAdvancedMap<number, RelationshipStatusInfo> | null = null;

    public flush(): boolean
    {
        this._userId = 0;
        this._relationshipStatusMap = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._userId = wrapper.readInt();
        this._relationshipStatusMap = new AdvancedMap();

        const relationshipsCount = wrapper.readInt();

        for(let i = 0; i < relationshipsCount; i++)
        {
            const relationship = new RelationshipStatusInfo(wrapper);

            this._relationshipStatusMap.add(relationship.relationshipStatusType, relationship);
        }

        return true;
    }

    public get userId(): number
    {
        return this._userId;
    }

    public get relationshipStatusMap(): IAdvancedMap<number, RelationshipStatusInfo> | null
    {
        return this._relationshipStatusMap;
    }
}
