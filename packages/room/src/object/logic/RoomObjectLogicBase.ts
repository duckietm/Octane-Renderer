import { IEventDispatcher, IRoomGeometry, IRoomObjectController, IRoomObjectEventHandler, IRoomObjectUpdateMessage } from '@octane/api';
import { RoomSpriteMouseEvent } from '@octane/events';

export class RoomObjectLogicBase implements IRoomObjectEventHandler
{
    private _events: IEventDispatcher | null = null;
    private _object: IRoomObjectController | null = null;
    private _time: number = 0;

    public initialize(data: unknown): void
    {
        return;
    }

    public dispose(): void
    {
        this._object = null;
    }

    public update(time: number): void
    {
        this._time = time;

        return;
    }

    public processUpdateMessage(message: IRoomObjectUpdateMessage | null): void
    {
        if(!message || !this._object) return;

        if(message.location) this._object.setLocation(message.location);
        if(message.direction) this._object.setDirection(message.direction);
    }

    public getEventTypes(): string[]
    {
        return [];
    }

    protected mergeTypes(baseTypes: string[], additionalTypes: string[]): string[]
    {
        const types = baseTypes.concat();

        for(const type of additionalTypes)
        {
            if(!type || (types.indexOf(type) >= 0)) continue;

            types.push(type);
        }

        return types;
    }

    public mouseEvent(event: RoomSpriteMouseEvent, geometry: IRoomGeometry): void
    {
        return;
    }

    public useObject(): void
    {
        return;
    }

    public setObject(object: IRoomObjectController | null): void
    {
        if(this._object === object) return;

        if(this._object)
        {
            this._object.setLogic(null);
        }

        if(!object)
        {
            this.dispose();

            this._object = null;

            return;
        }

        this._object = object;
        this._object.setLogic(this);
    }

    public tearDown(): void
    {
        return;
    }

    public get object(): IRoomObjectController | null
    {
        return this._object;
    }

    public get eventDispatcher(): IEventDispatcher | null
    {
        return this._events;
    }

    public set eventDispatcher(events: IEventDispatcher | null)
    {
        this._events = events;
    }

    public get widget(): string | null
    {
        return null;
    }

    public get contextMenu(): string | null
    {
        return null;
    }

    public get time(): number
    {
        return this._time;
    }
}
