import { IVector3D } from '../../utils';
import { IObjectData } from './object';

export interface ISelectedRoomObjectData
{
    id: number;
    category: number;
    operation: string | null;
    loc: IVector3D | null;
    dir: IVector3D | null;
    typeId: number;
    instanceData: string | null;
    stuffData: IObjectData | null;
    state: number;
    animFrame: number;
    posture: string | null;
    dispose: () => void;
}
