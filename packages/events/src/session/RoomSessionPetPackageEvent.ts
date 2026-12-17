import { IRoomSession, PetFigureData } from '@octane/api';
import { RoomSessionEvent } from './RoomSessionEvent';

export class RoomSessionPetPackageEvent extends RoomSessionEvent
{
    public static RSOPPE_OPEN_PET_PACKAGE_REQUESTED: string = 'RSOPPE_OPEN_PET_PACKAGE_REQUESTED';
    public static RSOPPE_OPEN_PET_PACKAGE_RESULT: string = 'RSOPPE_OPEN_PET_PACKAGE_RESULT';

    private _objectId: number = -1;
    // Only the request carries a figure; a result has none.
    private _figureData: PetFigureData | null;
    private _nameValidationStatus: number = 0;
    private _nameValidationInfo: string | null = null;

    constructor(petPackageName: string, session: IRoomSession, objectId: number, figureData: PetFigureData | null, nameValidationStatus: number, nameValidationInfo: string)
    {
        super(petPackageName, session);

        this._objectId = objectId;
        this._figureData = figureData;
        this._nameValidationStatus = nameValidationStatus;
        this._nameValidationInfo = nameValidationInfo;
    }

    public get objectId(): number
    {
        return this._objectId;
    }

    public get figureData(): PetFigureData | null
    {
        return this._figureData;
    }

    public get nameValidationStatus(): number
    {
        return this._nameValidationStatus;
    }

    public get nameValidationInfo(): string | null
    {
        return this._nameValidationInfo;
    }
}
