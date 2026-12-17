import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { CfhSanctionTypeData } from './CfhSanctionTypeData';

export class CfhSanctionMessageParser implements IMessageParser
{
    private _issueId: number = -1;
    private _accountId: number = 1;
    private _sanctionType: CfhSanctionTypeData | null = null;

    public flush(): boolean
    {
        this._issueId = -1;
        this._accountId = 1;
        this._sanctionType = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._issueId = wrapper.readInt();
        this._accountId = wrapper.readInt();
        this._sanctionType = new CfhSanctionTypeData(wrapper);

        return true;
    }

    public get issueId(): number
    {
        return this._issueId;
    }

    public get accountId(): number
    {
        return this._accountId;
    }

    public get sanctionType(): CfhSanctionTypeData | null
    {
        return this._sanctionType;
    }
}
