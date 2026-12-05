export class RoomDimmerPresetsMessageData
{
    constructor(
        public id: number,
        public type: number,
        public color: number,
        public brightness: number,
        /** Octane: the room is coloured but its furniture lights (add / screen sprites) are left unchanged. */
        public keepLights: boolean = false)
    {}
}
