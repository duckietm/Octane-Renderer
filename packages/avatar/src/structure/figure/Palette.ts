import { IAdvancedMap, IFigureDataPalette, IPalette, IPartColor } from '@octane/api';
import { AdvancedMap } from '@octane/utils';
import { PartColor } from './PartColor';

export class Palette implements IPalette
{
    private _id: number;
    private _colors: IAdvancedMap<string, IPartColor>;

    constructor(data: IFigureDataPalette)
    {
        if(!data) throw new Error('invalid_data');

        this._id = (data.id ?? 0);
        this._colors = new AdvancedMap();

        this.append(data);
    }

    public append(data: IFigureDataPalette): void
    {
        for(const color of (data.colors ?? []))
        {
            if(color.id === undefined) continue;

            const newColor = new PartColor(color);

            this._colors.add(color.id.toString(), newColor);
        }
    }

    public getColor(id: number): IPartColor | null
    {
        if((id === undefined) || id < 0) return null;

        return (this._colors.getValue(id.toString()) || null);
    }

    public get id(): number
    {
        return this._id;
    }

    public get colors(): IAdvancedMap<string, IPartColor>
    {
        return this._colors;
    }
}
