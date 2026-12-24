/**
 * A dark room with a light at one room object that also lights objects themselves (wired cinematic darkness, shapes 2
 * and 3), drawn inside the room canvas so the light follows every sprite's own outline.
 */
export interface IRoomObjectLight
{
    /** How dark the unlit room is, 0 to 1. */
    opacity: number;
    /** Half the width of the light on the ground in screen pixels; it is half as high. */
    radius: number;
    /** The share of the radius that is fully lit, 0 to 1; from there the light fades to the edge. */
    innerRatio: number;
    /** False lights only the target itself; true lights every object by its distance from the target. */
    allObjects: boolean;
}

/** The light as a canvas takes it: objects by their instance ids. */
export interface IRoomCanvasObjectLight extends IRoomObjectLight
{
    targetInstanceId: number;
    /** Never lit as a whole: the room itself and its cursors. */
    unlitInstanceIds: ReadonlySet<number>;
}
