import { IMessageComposer } from '@octane/api';

/** How a wired cinematic speech bubble ended, as AIR reports it in 1992. */
export const CinematicSpeechResult = {
    NEXT: 0,
    TIMEOUT: 1,
    CANCEL: 2
} as const;

/**
 * A wired cinematic speech bubble finished (AIR 1992): int roomId, int speechId (param 5 of the speech operation) and
 * int result (0 the user clicked next, 1 its time ran out, 2 its speaker was missing or left). Sent once per bubble.
 */
export class CinematicSpeechCompletedComposer implements IMessageComposer<[number, number, number]>
{
    private _data: [number, number, number] | null;

    constructor(roomId: number, speechId: number, result: number)
    {
        this._data = [ roomId, speechId, result ];
    }

    public getMessageArray(): [number, number, number]
    {
        if(this._data === null) throw new Error('CinematicSpeechCompletedComposer is disposed');

        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
