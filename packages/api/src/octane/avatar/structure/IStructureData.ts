import { IFigurePartSet } from './IFigurePartSet';
import { IPalette } from './IPalette';
import { ISetType } from './ISetType';

export interface IStructureData
{
    parse(data: any): boolean;
    appendJSON(data: any): boolean;
    getSetType(type: string): ISetType | null;
    getPalette(paletteId: number): IPalette | null;
    getFigurePartSet(id: number): IFigurePartSet | null;
}
