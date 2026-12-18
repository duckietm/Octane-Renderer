import { IAdvancedMap, IFigureDataSetType, IFigurePartSet, ISetType } from '@octane/api';
import { AdvancedMap } from '@octane/utils';
import { FigurePartSet } from './FigurePartSet';

export class SetType implements ISetType
{
    private _type: string;
    private _paletteId: number;
    private _isMandatory: { [index: string]: boolean[] };
    private _partSets: IAdvancedMap<string, IFigurePartSet>;

    constructor(data: IFigureDataSetType)
    {
        if(!data) throw new Error('invalid_data');

        this._type = (data.type ?? '');
        this._paletteId = (data.paletteId ?? 0);
        this._isMandatory = {};
        this._isMandatory['F'] = [(data.mandatory_f_0 ?? false), (data.mandatory_f_1 ?? false)];
        this._isMandatory['M'] = [(data.mandatory_m_0 ?? false), (data.mandatory_m_1 ?? false)];
        this._isMandatory['U'] = [false, false];
        this._partSets = new AdvancedMap();

        this.append(data);
    }

    public dispose(): void
    {
        for(const set of this._partSets.getValues())
        {
            const partSet = set as FigurePartSet;

            partSet.dispose();
        }

        this._partSets.reset();
    }

    public cleanUp(data: IFigureDataSetType): void
    {
        for(const set of (data.sets ?? []))
        {
            if(set.id === undefined) continue;

            const setId = set.id.toString();
            const partSet = (this._partSets.getValue(setId) as FigurePartSet);

            if(partSet)
            {
                partSet.dispose();

                this._partSets.remove(setId);
            }
        }
    }

    public append(setType: IFigureDataSetType): void
    {
        if(!setType || !setType.sets) return;

        for(const set of setType.sets)
        {
            if(set.id === undefined) continue;

            this._partSets.add(set.id.toString(), new FigurePartSet(this._type, set));
        }
    }

    public getDefaultPartSet(gender: string): IFigurePartSet | null
    {
        for(const set of this._partSets.getValues())
        {
            if(!set) continue;

            if((set.clubLevel === 0) && ((set.gender === gender) || (set.gender === 'U'))) return set;
        }

        return null;
    }

    public getPartSet(id: number): IFigurePartSet | null
    {
        return (this._partSets.getValue(id.toString()) ?? null);
    }

    public get type(): string
    {
        return this._type;
    }

    public get paletteID(): number
    {
        return this._paletteId;
    }

    public isMandatory(gender: string, clubLevel: number): boolean
    {
        return this._isMandatory[gender.toUpperCase()][Math.min(clubLevel, 1)];
    }

    public optionalFromClubLevel(gender: string): number
    {
        const mandatoryFlags = this._isMandatory[gender.toUpperCase()];

        return mandatoryFlags.indexOf(false);
    }

    public get partSets(): IAdvancedMap<string, IFigurePartSet>
    {
        return this._partSets;
    }
}
