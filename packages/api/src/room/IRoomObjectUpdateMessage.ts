import { IVector3D } from '../utils/IVector3D';

export interface IRoomObjectUpdateMessage
{
    readonly location: IVector3D | null;
    readonly direction: IVector3D | null;
}
