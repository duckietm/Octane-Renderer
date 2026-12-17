import { IMessageDataWrapper } from '@octane/api';

/**
 * One player row of the results screen. The base record is (userId, name,
 * score); the official Game2TeamPlayerData extras (figure, gender and the
 * Game2PlayerStatsData hits / kills plus the lobby skill level) arrive in the
 * optional stats tail of SnowWarOnGameEndingParser and are merged in by
 * applyStats, so they stay undefined against older servers.
 */
export class SnowWarGameResultPlayerData
{
    private _userId: number;
    private _name: string;
    private _score: number;
    private _figure: string | undefined = undefined;
    private _gender: string | undefined = undefined;
    private _snowballHits: number | undefined = undefined;
    private _kills: number | undefined = undefined;
    private _skillLevel: number | undefined = undefined;

    constructor(wrapper: IMessageDataWrapper)
    {
        this._userId = wrapper.readInt();
        this._name = wrapper.readString();
        this._score = wrapper.readInt();
    }

    public applyStats(figure: string, gender: string, snowballHits: number, kills: number, skillLevel: number): void
    {
        this._figure = figure;
        this._gender = gender;
        this._snowballHits = snowballHits;
        this._kills = kills;
        this._skillLevel = skillLevel;
    }

    public get userId(): number
    {
        return this._userId;
    }

    public get name(): string
    {
        return this._name;
    }

    public get score(): number
    {
        return this._score;
    }

    public get figure(): string | undefined
    {
        return this._figure;
    }

    public get gender(): string | undefined
    {
        return this._gender;
    }

    public get snowballHits(): number | undefined
    {
        return this._snowballHits;
    }

    public get kills(): number | undefined
    {
        return this._kills;
    }

    /** AIR GameLobbyPlayerData.skillLevel (1-30). */
    public get skillLevel(): number | undefined
    {
        return this._skillLevel;
    }
}
