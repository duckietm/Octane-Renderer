import { IMessageDataWrapper, IMessageParser } from '@octane/api';

/** The operation codes of the wired cinematic camera: the same numbers as the action element codes of the boxes. */
export const CinematicOperationCode = {
    STOP_CAMERA_CONTROL: 70,
    CAMERA_SHAKE: 71,
    MOVE_CAMERA: 72,
    CAMERA_FOLLOWS_OBJECT: 73,
    ZOOM_CAMERA: 74,
    CAMERA_FX: 75,
    CONTROL_USER_CAMERA: 76,
    DARKNESS: 79,
    CINEMATIC_SPEECH: 80,
    CLOSE_CINEMATIC_SPEECH: 86
} as const;

/** One cinematic operation: its code, its int params (meaning per code) and the text, which only a speech (80) carries. */
export interface CinematicOperation
{
    readonly code: number;
    readonly params: readonly number[];
    readonly text: string;
}

/**
 * The wired cinematic camera operations for one room (AIR 848): int roomId, int count, then per operation int code,
 * int paramCount, paramCount ints and, only for a speech (80), a string. A negative count makes the packet invalid.
 */
export class CinematicOperationsParser implements IMessageParser
{
    private _roomId: number = 0;
    private _operations: CinematicOperation[] = [];

    public flush(): boolean
    {
        this._roomId = 0;
        this._operations = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._roomId = wrapper.readInt();

        const count = wrapper.readInt();

        if(count < 0) return false;

        const operations: CinematicOperation[] = [];

        for(let index = 0; index < count; index++)
        {
            const code = wrapper.readInt();
            const paramCount = wrapper.readInt();

            if(paramCount < 0) return false;

            const params: number[] = [];

            for(let paramIndex = 0; paramIndex < paramCount; paramIndex++) params.push(wrapper.readInt());

            const text = (code === CinematicOperationCode.CINEMATIC_SPEECH) ? wrapper.readString() : '';

            operations.push({ code, params, text });
        }

        this._operations = operations;

        return true;
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    /** The operations in the order they must be applied. */
    public get operations(): readonly CinematicOperation[]
    {
        return this._operations;
    }
}
