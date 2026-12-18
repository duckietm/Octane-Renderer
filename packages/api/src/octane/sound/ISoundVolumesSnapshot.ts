export interface ISoundVolumesSnapshot
{
    system: number;
    furni: number;
    trax: number;
    soundboard: number;
    /** The WIRED sample volume (fraction 0..1). */
    wired: number;
}
