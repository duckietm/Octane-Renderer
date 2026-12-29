import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { readWiredLong } from './WiredVariableData';
import { IWiredVariableStorage } from './WiredVariableHoldersPageParser';

/** `WiredVariableStorageParameter` with its leading variable id. */
export interface IWiredPermanentVariable extends IWiredVariableStorage
{
    variableId: string;
}

/** The entity types of a holder; a Habbo's list is the one that carries no owner. */
export const WIRED_PERMANENT_VARIABLES_ENTITY_HABBO = 1;
export const WIRED_PERMANENT_VARIABLES_ENTITY_PET = 2;
export const WIRED_PERMANENT_VARIABLES_ENTITY_BOT = 4;

/**
 * Official AIR `WiredUserPermanentVariablesList` (2933): one holder and the permanent variables it holds.
 * An entity that is not a Habbo (a pet or a bot) also carries its owner: id, name and figure. The entity id is the
 * server's holder key, negative for pets and bots.
 */
export class WiredUserPermanentVariablesListParser implements IMessageParser
{
    private _entityType: number = 0;
    private _entityId: number = 0;
    private _entityName: string = '';
    private _entityFigure: string = '';
    private _ownerId: number = 0;
    private _ownerName: string = '';
    private _ownerFigure: string = '';
    private _variables: IWiredPermanentVariable[] = [];

    public flush(): boolean
    {
        this._entityType = 0;
        this._entityId = 0;
        this._entityName = '';
        this._entityFigure = '';
        this._ownerId = 0;
        this._ownerName = '';
        this._ownerFigure = '';
        this._variables = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._entityType = wrapper.readInt();
        this._entityId = wrapper.readInt();
        this._entityName = wrapper.readString();
        this._entityFigure = wrapper.readString();

        if(this._entityType !== WIRED_PERMANENT_VARIABLES_ENTITY_HABBO)
        {
            this._ownerId = wrapper.readInt();
            this._ownerName = wrapper.readString();
            this._ownerFigure = wrapper.readString();
        }

        this._variables = [];

        const total = wrapper.readInt();

        for(let i = 0; i < total; i++)
        {
            this._variables.push({
                variableId: wrapper.readString(),
                value: wrapper.readInt(),
                creationTime: readWiredLong(wrapper),
                creationTimeStr: wrapper.readString(),
                lastUpdateTime: readWiredLong(wrapper),
                lastUpdateTimeStr: wrapper.readString()
            });
        }

        return true;
    }

    public get entityType(): number
    {
        return this._entityType;
    }

    public get entityId(): number
    {
        return this._entityId;
    }

    public get entityName(): string
    {
        return this._entityName;
    }

    public get entityFigure(): string
    {
        return this._entityFigure;
    }

    public get ownerId(): number
    {
        return this._ownerId;
    }

    public get ownerName(): string
    {
        return this._ownerName;
    }

    public get ownerFigure(): string
    {
        return this._ownerFigure;
    }

    public get variables(): IWiredPermanentVariable[]
    {
        return this._variables;
    }
}
