import { IMessageDataWrapper, IMessageParser } from '@octane/api';
import { RoomUnitStatusAction } from './RoomUnitStatusAction';
import { RoomUnitStatusMessage } from './RoomUnitStatusMessage';

function parseLocaleFloat(value: string): number
{
    if(!value) return 0;

    return parseFloat(value.replace(',', '.'));
}

export class RoomUnitStatusParser implements IMessageParser
{
    private _statuses: RoomUnitStatusMessage[] = [];
    private _groupRoles: Map<number, number> = new Map();

    public flush(): boolean
    {
        this._statuses = [];
        this._groupRoles = new Map();

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        let totalUnits = wrapper.readInt();

        while(totalUnits > 0)
        {
            // Adds the unit's status to the list itself (none when the unit has no actions).
            this.parseStatus(wrapper);

            totalUnits--;
        }

        // Group invitations: when a user's role in the room's group changes the server adds it after the records (AIR
        // reads roomGroupRole inside every record): a count, then per user its room index and role. Optional: a
        // normal status update ends here.
        if(!wrapper.bytesAvailable) return true;

        const totalRoles = wrapper.readInt();

        for(let i = 0; i < totalRoles; i++)
        {
            const roomIndex = wrapper.readInt();
            const role = wrapper.readInt();

            this._groupRoles.set(roomIndex, role);
        }

        return true;
    }

    public parseStatus(wrapper: IMessageDataWrapper): void
    {
        if(!wrapper) return;

        const unitId = wrapper.readInt();
        const x = wrapper.readInt();
        const y = wrapper.readInt();
        const z = parseLocaleFloat(wrapper.readString());
        const headDirection = ((wrapper.readInt() % 8) * 45);
        const direction = ((wrapper.readInt() % 8) * 45);
        const actions = wrapper.readString();

        let targetX = 0;
        let targetY = 0;
        let targetZ = 0;
        let height = 0;
        let canStandUp = false;
        let didMove = false;

        if(actions)
        {
            const actionParts = actions.split('/');
            const statusActions: RoomUnitStatusAction[] = [];

            for(const action of actionParts)
            {
                const parts = action.split(' ');

                if(parts[0] === '') continue;

                if(parts.length >= 2)
                {
                    switch(parts[0])
                    {
                        case 'mv': {
                            const values = parts[1].split(',');

                            if(values.length >= 3)
                            {
                                targetX = parseInt(values[0]);
                                targetY = parseInt(values[1]);
                                targetZ = parseLocaleFloat(values[2]);
                                didMove = true;
                            }

                            break;
                        }
                        case 'sit': {
                            const sitHeight = parseLocaleFloat(parts[1]);

                            if(parts.length >= 3) canStandUp = (parts[2] === '1');

                            height = sitHeight;

                            break;
                        }
                        case 'lay': {
                            // AIR lifts the avatar by the absolute lay height; a negative one only lays it inside the furni.
                            height = Math.abs(parseLocaleFloat(parts[1]));

                            break;
                        }
                    }
                }

                statusActions.push(new RoomUnitStatusAction(parts[0], parts[1]));
            }

            this._statuses.push(new RoomUnitStatusMessage(unitId, x, y, z, height, headDirection, direction, targetX, targetY, targetZ, didMove, canStandUp, statusActions));
        }
    }

    public get statuses(): RoomUnitStatusMessage[]
    {
        return this._statuses;
    }

    /** Room index to room group role, for the users whose role changed (empty on a normal status update). */
    public get groupRoles(): ReadonlyMap<number, number>
    {
        return this._groupRoles;
    }
}
