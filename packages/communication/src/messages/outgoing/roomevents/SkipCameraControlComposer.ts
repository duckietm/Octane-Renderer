import { IMessageComposer } from '@octane/api';

/**
 * The user skips the wired camera control (AIR 628, no fields). The client keeps the camera until the server answers
 * with a stop operation (70).
 */
export class SkipCameraControlComposer implements IMessageComposer<[]>
{
    public getMessageArray(): []
    {
        return [];
    }

    public dispose(): void
    {
        return;
    }
}
