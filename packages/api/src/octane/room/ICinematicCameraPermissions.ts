/**
 * What the viewer may still do while the wired cinematic camera controls the room (op 76 of the official client).
 * Every flag is off by default: the room cannot be walked in, zoomed or clicked through the camera.
 */
export interface ICinematicCameraPermissions
{
    /** Clicking a tile walks (op 76 param 0). */
    allowWalking: boolean;
    /** The viewer may zoom with the wheel or the zoom buttons; a zoom of theirs ends a running camera zoom (param 2). */
    allowUserZoom: boolean;
    /** Clicks reach room units; otherwise they pass through them to what is behind (param 8). */
    allowClickUsers: boolean;
    /** Clicks reach floor and wall furni; otherwise they pass through them (param 9). */
    allowClickFurni: boolean;
}
