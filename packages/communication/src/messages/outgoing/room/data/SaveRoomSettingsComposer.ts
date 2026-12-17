import { IMessageComposer } from '@octane/api';

export class SaveRoomSettingsComposer
implements
    IMessageComposer<
    ConstructorParameters<typeof SaveRoomSettingsComposer>
    >
{
    private _data: ConstructorParameters<typeof SaveRoomSettingsComposer>;

    constructor(
        roomId: number,
        roomName: string,
        roomDescription: string,
        lockState: number,
        password: string | null,
        userCount: number,
        categoryId: number,
        tagsCount: number,
        tags: string[],
        tradeState: number,
        allowPets: boolean,
        allowPetsEat: boolean,
        allowWalkthrough: boolean,
        hideWalls: boolean,
        wallThickness: number,
        floorThickness: number,
        muteState: number,
        kickState: number,
        banState: number,
        chatBubbleMode: number,
        chatBubbleWeight: number,
        chatBubbleSpeed: number,
        chatDistance: number,
        chatFloodProtection: number,
        allowUnderpass?: boolean,
        muteAllPets?: boolean,
        leaveOnDoorTileEnabled?: boolean,
        idleSleepEnabled?: boolean,
        idleSleepTimeoutSeconds?: number,
        idleAutokickEnabled?: boolean,
        idleAutokickTimeoutSeconds?: number
    )
    {
        //@ts-ignore
        this._data = [];

        this._data.push(
            roomId,
            roomName,
            roomDescription,
            lockState,
            password ?? '',
            userCount,
            categoryId
        );

        // AIR ?_-D2e?/?_-K1U?: empty tags are left out of the count and the list, a null password goes as "".
        const savedTags = (tags ?? []).filter(tag => !!tag);

        this._data.push(savedTags.length, ...savedTags);

        this._data.push(
            tradeState,
            allowPets,
            allowPetsEat,
            allowWalkthrough,
            hideWalls,
            wallThickness,
            floorThickness,
            muteState,
            kickState,
            banState,
            chatBubbleMode,
            chatBubbleWeight,
            chatBubbleSpeed,
            chatDistance,
            chatFloodProtection
        );

        if(allowUnderpass !== undefined) this._data.push(allowUnderpass);

        if(muteAllPets !== undefined) this._data.push(
            muteAllPets,
            leaveOnDoorTileEnabled ?? true,
            idleSleepEnabled ?? false,
            idleSleepTimeoutSeconds ?? 0,
            idleAutokickEnabled ?? false,
            idleAutokickTimeoutSeconds ?? 0
        );
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
