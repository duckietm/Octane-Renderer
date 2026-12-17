import { IMessageDataWrapper } from '@octane/api';
import { describe, expect, it } from 'vitest';
import { SnowWarGameObjectData } from './SnowWarGameObjectData';
import { SnowWarLobbyTeamsParser } from './SnowWarLobbyTeamsParser';
import { SnowWarOnGameEndingParser } from './SnowWarOnGameEndingParser';
import { SnowWarSubturnEventData } from './SnowWarSubturnEventData';

type Value = number | string | boolean;

const wrapperOf = (values: Value[]): IMessageDataWrapper =>
{
    let index = 0;
    const next = () => values[index++];

    return {
        readByte: () => next() as number,
        readBytes: () =>
        {
            throw new Error('readBytes is not used');
        },
        readBoolean: () => next() as boolean,
        readShort: () => next() as number,
        readInt: () => next() as number,
        readFloat: () => next() as number,
        readDouble: () => next() as number,
        readString: () => next() as string,
        header: 0,
        get bytesAvailable()
        {
            return index < values.length;
        }
    };
};

describe('SnowWar cooperative mode packets', () =>
{
    it('reads the snowman from the full game status', () =>
    {
        const snowman = new SnowWarGameObjectData(wrapperOf([ 6, 40, 48000, 51200, 4, 25, 19, 2, 5, 3, 0 ]));

        expect(snowman.objectType).toBe(SnowWarGameObjectData.OBJECT_TYPE_SNOWMAN);
        expect(snowman.objectId).toBe(40);
        expect([ snowman.worldX, snowman.worldY, snowman.rotation ]).toEqual([ 48000, 51200, 4 ]);
        expect([ snowman.maxHitPoints, snowman.hitPoints ]).toEqual([ 25, 19 ]);
        expect([ snowman.wave, snowman.totalWaves, snowman.enemiesRemaining, snowman.outcome ]).toEqual([ 2, 5, 3, 0 ]);
    });

    it('marks a bot avatar', () =>
    {
        const bot = new SnowWarGameObjectData(wrapperOf([ 1, 12, 3200, 6400, 2, 2, 2, 1, 0, 0, 1, 2, 3200, 6400, 0, -1001, 1, 12, 'Snow bandit 1', '', 'hd-180-1', 'M' ]));

        expect(bot.isBot).toBe(1);
        expect(bot.userId).toBe(-1001);
        expect(bot.name).toBe('Snow bandit 1');
    });

    it('reads the snowman status, bot spawn and bot removed events', () =>
    {
        const status = new SnowWarSubturnEventData(wrapperOf([ 14, 18, 25, 3, 5, 2, 0 ]));
        expect(status.eventType).toBe(SnowWarSubturnEventData.EVENT_TYPE_PVE_STATUS);
        expect([ status.hitPoints, status.maxHitPoints, status.wave, status.totalWaves, status.enemiesRemaining, status.outcome ]).toEqual([ 18, 25, 3, 5, 2, 0 ]);

        const spawn = new SnowWarSubturnEventData(wrapperOf([ 15, 31, -2003, 1, 9600, 12800, 6, 2, 2, 'Snow bandit 3', 'hd-600-1', 'F' ]));
        expect(spawn.eventType).toBe(SnowWarSubturnEventData.EVENT_TYPE_PVE_BOT_SPAWN);
        expect([ spawn.objectId, spawn.userId, spawn.teamId ]).toEqual([ 31, -2003, 1 ]);
        expect([ spawn.targetX, spawn.targetY, spawn.rotation, spawn.health, spawn.snowballCount ]).toEqual([ 9600, 12800, 6, 2, 2 ]);
        expect([ spawn.name, spawn.figure, spawn.gender ]).toEqual([ 'Snow bandit 3', 'hd-600-1', 'F' ]);

        const removed = new SnowWarSubturnEventData(wrapperOf([ 16, 31 ]));
        expect(removed.eventType).toBe(SnowWarSubturnEventData.EVENT_TYPE_PVE_BOT_REMOVED);
        expect(removed.objectId).toBe(31);
    });

    it('reads the lobby mode after the skill levels, and defaults to teams without it', () =>
    {
        const lobby: Value[] = [ 2, 1, 0, 7, 0, 'Ann', 'hd-180-1', 'F', 7, 8, 1, 8, 'Snowy', true, 1, 7, 4 ];

        const legacy = new SnowWarLobbyTeamsParser();
        legacy.flush();
        expect(legacy.parse(wrapperOf(lobby))).toBe(true);
        expect(legacy.mode).toBe(0);
        expect(legacy.cooperativeAvailable).toBe(false);

        const parser = new SnowWarLobbyTeamsParser();
        parser.flush();
        expect(parser.parse(wrapperOf([ ...lobby, 1, true ]))).toBe(true);
        expect(parser.players[0].skillLevel).toBe(4);
        expect(parser.mode).toBe(1);
        expect(parser.cooperativeAvailable).toBe(true);
    });

    it('reads how a cooperative match went after the player stats', () =>
    {
        const ending: Value[] = [ 5, 2, 0, 12, 1, 7, 'Ann', 12, 1, 0, 0, 7, 7, 1, 7, 'hd-180-1', 'F', 9, 3, 4 ];

        const teams = new SnowWarOnGameEndingParser();
        teams.flush();
        expect(teams.parse(wrapperOf(ending))).toBe(true);
        expect(teams.cooperative).toBe(false);
        expect(teams.outcome).toBe(0);

        const parser = new SnowWarOnGameEndingParser();
        parser.flush();
        expect(parser.parse(wrapperOf([ ...ending, 1, 2 ]))).toBe(true);
        expect(parser.teams[0].players[0].kills).toBe(3);
        expect(parser.cooperative).toBe(true);
        expect(parser.outcome).toBe(2);
    });
});
