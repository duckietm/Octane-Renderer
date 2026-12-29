import { RoomObjectVariable } from '@octane/api';
import { FloorHeightMapMessageParser, RoomHeightMapUpdateEvent } from '@octane/communication';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import './RoomEngine';
import { RoomMessageHandler } from './RoomMessageHandler';
import { FurnitureStackingHeightMap } from './utils';

vi.mock('./GetRoomMessageHandler', () => ({ GetRoomMessageHandler: () => ({}) }));
vi.mock('./GetRoomEngine', () => ({ GetRoomEngine: () => null }));

const floorOf = (model: string) =>
{
    const parser = new FloorHeightMapMessageParser();

    parser.parseModel(model, -1);

    return parser;
};

describe('RoomMessageHandler floor plan preview', () =>
{
    let stacking: FurnitureStackingHeightMap;
    let handler: RoomMessageHandler;

    beforeEach(() =>
    {
        const server = new FurnitureStackingHeightMap(3, 1);

        for(let x = 0; x < 3; x++) server.setIsRoomTile(x, 0, true);

        server.setTileHeight(1, 0, 1.5);
        server.setStackingBlocked(2, 0, true);
        stacking = server;
        handler = Object.create(RoomMessageHandler.prototype) as RoomMessageHandler;

        Object.assign(handler, {
            _currentRoomId: 5,
            _serverFloor: floorOf('000'),
            _serverStackingMap: server,
            _previewFloor: null,
            _rebuildFloorGeometry: () => ({ holeMap: [] }),
            _roomEngine: {
                getRoomObject: () => ({ model: { getValue: (key: string): null => (key === RoomObjectVariable.ROOM_MAP_DATA) ? null : null }, processUpdateMessage: vi.fn() }),
                getFurnitureStackingHeightMap: () => stacking,
                setFurnitureStackingHeightMap: (_: number, map: FurnitureStackingHeightMap) => (stacking = map),
                refreshTileObjectMap: vi.fn()
            }
        });
    });

    it('keeps what stands on a tile above its new floor', () =>
    {
        handler.applyFloorModelLocally('0200', -1);

        expect(stacking.getTileHeight(0, 0)).toBe(0);
        expect(stacking.getTileHeight(1, 0)).toBe(3.5);
        expect(stacking.getStackingBlocked(2, 0)).toBe(true);
        expect(stacking.getIsRoomTile(3, 0)).toBe(true);
        expect(stacking.getStackingBlocked(3, 0)).toBe(false);
    });

    it('gives the furni heights back when a tile that was taken away returns', () =>
    {
        handler.applyFloorModelLocally('0xx', -1);
        expect(stacking.getIsRoomTile(1, 0)).toBe(false);

        handler.applyFloorModelLocally('000', -1);
        expect(stacking.getTileHeight(1, 0)).toBe(1.5);
        expect(stacking.getStackingBlocked(2, 0)).toBe(true);
    });

    it('puts a height update of the server on the drawn floor', () =>
    {
        handler.applyFloorModelLocally('300', -1);

        const event = Object.create(RoomHeightMapUpdateEvent.prototype) as RoomHeightMapUpdateEvent;
        let left = 1;

        Object.assign(event, { getParser: () => ({ next: () => (left-- > 0), x: 0, y: 0, tileHeight: () => 1, isStackingBlocked: () => false, isRoomTile: () => true }) });
        Object.defineProperty(event, 'connection', { value: {} });
        (handler as unknown as { onRoomHeightMapUpdateEvent: (event: RoomHeightMapUpdateEvent) => void }).onRoomHeightMapUpdateEvent(event);

        expect(stacking.getTileHeight(0, 0)).toBe(4);

        handler.applyFloorModelLocally('000', -1);
        expect(stacking.getTileHeight(0, 0)).toBe(1);
    });
});
