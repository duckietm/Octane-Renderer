import { AlphaTolerance, IObjectVisualizationData, IPlaneVisualization, IRoomGeometry, IRoomObjectModel, IRoomObjectSprite, IRoomPlane, IVector3D, RoomObjectSpriteType, RoomObjectVariable } from '@octane/api';
import { ToInt32, Vector3d } from '@octane/utils';
import { Filter, Rectangle, Texture } from 'pixi.js';
import { RoomMapData } from '../../RoomMapData';
import { RoomMapMaskData } from '../../RoomMapMaskData';
import { RoomPlaneBitmapMaskData } from '../../RoomPlaneBitmapMaskData';
import { RoomPlaneBitmapMaskParser } from '../../RoomPlaneBitmapMaskParser';
import { RoomPlaneData } from '../../RoomPlaneData';
import { RoomPlaneParser } from '../../RoomPlaneParser';
import { RoomObjectSpriteVisualization } from '../RoomObjectSpriteVisualization';
import { RoomPlane } from './RoomPlane';
import { RoomVisualizationData } from './RoomVisualizationData';

export class RoomVisualization extends RoomObjectSpriteVisualization implements IPlaneVisualization
{
    private static FLOOR_COLOR: number = 0xFFFFFF;
    private static FLOOR_COLOR_LEFT: number = 0xDDDDDD;
    private static FLOOR_COLOR_RIGHT: number = 0xBBBBBB;
    private static WALL_COLOR_TOP: number = 0xFFFFFF;
    private static WALL_COLOR_SIDE: number = 0xCCCCCC;
    private static WALL_COLOR_BOTTOM: number = 0x999999;
    private static WALL_COLOR_BORDER: number = 0x999999;
    private static LANDSCAPE_COLOR_TOP: number = 0xFFFFFF;
    private static LANDSCAPE_COLOR_SIDE: number = 0xCCCCCC;
    private static LANDSCAPE_COLOR_BOTTOM: number = 0x999999;
    private static ROOM_DEPTH_OFFSET: number = 2000;

    protected _data: RoomVisualizationData | null = null;

    private _roomPlaneParser: RoomPlaneParser = new RoomPlaneParser();
    private _roomPlaneBitmapMaskParser: RoomPlaneBitmapMaskParser = new RoomPlaneBitmapMaskParser();
    private _geometryUpdateId: number = -1;
    private _boundingRectangle: Rectangle | null = null;
    private _directionX: number = 0;
    private _directionY: number = 0;
    private _directionZ: number = 0;
    private _floorThickness: number = 1;
    private _wallThickness: number = 1;
    private _holeUpdateTime: number = NaN;
    private _planes: RoomPlane[] = [];
    private _visiblePlanes: RoomPlane[] = [];
    private _visiblePlaneSpriteNumbers: number[] = [];
    private _roomScale: number = 0;
    private _colorBackgroundOnly: boolean = true;
    private _color: number = 0xFFFFFF;
    private _redColor: number = 0xFFFFFF;
    private _greenColor: number = 0xFFFFFF;
    private _blueColor: number = 0xFFFFFF;
    private _wallType: string | null = null;
    private _floorType: string | null = null;
    private _landscapeType: string | null = null;
    private _typeVisibility: boolean[] = [];
    private _assetUpdateCounter: number = 0;
    private _maskData: RoomMapMaskData | null = null;
    private _isPlaneSet: boolean = false;

    private _highlightAreaX: number = 0;
    private _highlightAreaY: number = 0;
    private _highlightAreaWidth: number = 0;
    private _highlightAreaHeight: number = 0;
    private _highlightFilter: Filter | null = null;
    private _highlightPlaneOffsets: number[] = [];

    constructor()
    {
        super();

        this._typeVisibility[RoomPlane.TYPE_UNDEFINED] = false;
        this._typeVisibility[RoomPlane.TYPE_FLOOR] = true;
        this._typeVisibility[RoomPlane.TYPE_WALL] = true;
        this._typeVisibility[RoomPlane.TYPE_LANDSCAPE] = true;
    }

    public initialize(data: IObjectVisualizationData): boolean
    {
        if(!(data instanceof RoomVisualizationData)) return false;

        this._data = data;

        super.initialize(data);

        data.setGraphicAssetCollection(this.asset);

        return true;
    }

    public dispose(): void
    {
        super.dispose();

        this.clearPlanes();

        this._planes = [];
        this._visiblePlanes = [];
        this._visiblePlaneSpriteNumbers = [];
        this._highlightPlaneOffsets = [];

        // The parsers are kept (disposed): update() stops once the object is gone, so nothing reads them again.
        this._roomPlaneParser.dispose();
        this._roomPlaneBitmapMaskParser.dispose();


        if(this._data)
        {
            this._data.clearCache();

            this._data = null;
        }
    }

    protected reset(): void
    {
        super.reset();

        this._floorType = null;
        this._wallType = null;
        this._landscapeType = null;
        this._maskData = null;
        this._geometryUpdateId = -1;
        this._roomScale = 0;
    }

    public update(geometry: IRoomGeometry, time: number, update: boolean, skipUpdate: boolean): void
    {
        if(!this.object || !geometry) return;

        const geometryUpdate = this.updateGeometry(geometry);
        const objectModel = this.object.model;

        let needsUpdate = geometryUpdate;

        if(this.updateThickness(objectModel)) needsUpdate = true;

        if(this.updateHole(objectModel)) needsUpdate = true;

        this.initializeRoomPlanes();

        if(this.updateMasks(objectModel)) needsUpdate = true;

        if(this.updatePlaneTexturesAndVisibilities(objectModel)) needsUpdate = true;

        if(this.updatePlanes(geometry, geometryUpdate, time, needsUpdate)) needsUpdate = true;

        if(needsUpdate)
        {
            let index = 0;

            while(index < this._visiblePlanes.length)
            {
                const spriteIndex = this._visiblePlaneSpriteNumbers[index];
                const sprite = this.getSprite(spriteIndex);
                const plane = this._visiblePlanes[index];

                if(sprite && plane && (plane.type !== RoomPlane.TYPE_LANDSCAPE))
                {
                    if(this._colorBackgroundOnly)
                    {
                        let colorValue = plane.color;

                        const red = (((colorValue & 0xFF) * this._redColor) / 0xFF);
                        const green = ((((colorValue >> 8) & 0xFF) * this._greenColor) / 0xFF);
                        const blue = ((((colorValue >> 16) & 0xFF) * this._blueColor) / 0xFF);
                        const alpha = (colorValue >> 24);

                        colorValue = ((((alpha << 24) + (blue << 16)) + (green << 8)) + red);

                        sprite.color = colorValue;
                    }
                    else
                    {
                        sprite.color = plane.color;
                    }
                }

                index++;
            }
        }

        if(needsUpdate) this.updateSpriteCounter++;

        this.updateModelCounter = objectModel.updateCounter;
    }

    private updateGeometry(geometry: IRoomGeometry): boolean
    {
        if(!geometry) return false;

        if(this._geometryUpdateId === geometry.updateId) return false;

        this._geometryUpdateId = geometry.updateId;
        this._boundingRectangle = null;

        const direction = geometry.direction;

        if(direction && ((direction.x !== this._directionX) || (direction.y !== this._directionY) || (direction.z !== this._directionZ) || (geometry.scale !== this._roomScale)))
        {
            this._directionX = direction.x;
            this._directionY = direction.y;
            this._directionZ = direction.z;
            this._roomScale = geometry.scale;

            return true;
        }

        return false;
    }

    private updateThickness(model: IRoomObjectModel): boolean
    {
        if(this.updateModelCounter === model.updateCounter) return false;

        const floorThickness = model.getValue<number>(RoomObjectVariable.ROOM_FLOOR_THICKNESS);
        const wallThickness = model.getValue<number>(RoomObjectVariable.ROOM_WALL_THICKNESS);

        if((!isNaN(floorThickness) && !isNaN(wallThickness)) && ((floorThickness !== this._floorThickness) || (wallThickness !== this._wallThickness)))
        {
            this._floorThickness = floorThickness;
            this._wallThickness = wallThickness;

            this.clearPlanes();

            return true;
        }

        return false;
    }

    private updateHole(model: IRoomObjectModel): boolean
    {
        if(this.updateModelCounter === model.updateCounter) return false;

        const holeUpdate = model.getValue<number>(RoomObjectVariable.ROOM_FLOOR_HOLE_UPDATE_TIME);

        if(!isNaN(holeUpdate) && (holeUpdate !== this._holeUpdateTime))
        {
            this._holeUpdateTime = holeUpdate;

            this.clearPlanes();

            return true;
        }

        return false;
    }

    private updatePlaneTexturesAndVisibilities(model: IRoomObjectModel): boolean
    {
        if(this.updateModelCounter === model.updateCounter) return false;

        const floorType = model.getValue<string>(RoomObjectVariable.ROOM_FLOOR_TYPE);
        const wallType = model.getValue<string>(RoomObjectVariable.ROOM_WALL_TYPE);
        const landscapeType = model.getValue<string>(RoomObjectVariable.ROOM_LANDSCAPE_TYPE);

        const floorVisibility = (model.getValue<number>(RoomObjectVariable.ROOM_FLOOR_VISIBILITY) === 1);
        const wallVisibility = (model.getValue<number>(RoomObjectVariable.ROOM_WALL_VISIBILITY) === 1);
        const landscapeVisibility = (model.getValue<number>(RoomObjectVariable.ROOM_LANDSCAPE_VISIBILITY) === 1);

        let result = false;

        result = this.updatePlaneTypes(floorType, wallType, landscapeType);

        result = this.updatePlaneVisibility(floorVisibility, wallVisibility, landscapeVisibility) ? true : result;

        return result;
    }

    private updateMasks(model: IRoomObjectModel): boolean
    {
        if(this.updateModelCounter === model.updateCounter) return false;

        let didUpdate = false;

        const planeMask = model.getValue<RoomMapMaskData>(RoomObjectVariable.ROOM_PLANE_MASK_XML);

        if(planeMask !== this._maskData)
        {
            this.updatePlaneMasks(planeMask);

            this._maskData = planeMask;

            didUpdate = true;
        }

        const backgroundColor = model.getValue<number>(RoomObjectVariable.ROOM_BACKGROUND_COLOR);

        if(backgroundColor !== this._color)
        {
            this._color = backgroundColor;
            this._redColor = (this._color & 0xFF);
            this._greenColor = ((this._color >> 8) & 0xFF);
            this._blueColor = ((this._color >> 16) & 0xFF);

            didUpdate = true;
        }

        const backgroundOnly = (model.getValue<boolean>(RoomObjectVariable.ROOM_COLORIZE_BG_ONLY) || false);

        if(backgroundOnly !== this._colorBackgroundOnly)
        {
            this._colorBackgroundOnly = backgroundOnly;

            didUpdate = true;
        }

        return didUpdate;
    }

    private clearPlanes(): void
    {
        if(this._planes)
        {
            while(this._planes.length)
            {
                const plane = this._planes[0];

                if(plane) plane.dispose();

                this._planes.shift();
            }

            this._planes = [];
            this._highlightPlaneOffsets = [];
        }

        this._isPlaneSet = false;
        this._assetUpdateCounter = (this._assetUpdateCounter + 1);

        this.reset();
    }

    protected initializeRoomPlanes(): void
    {
        if(!this.object || this._isPlaneSet) return;

        if(!isNaN(this._floorThickness)) this._roomPlaneParser.floorThicknessMultiplier = this._floorThickness;
        if(!isNaN(this._wallThickness)) this._roomPlaneParser.wallThicknessMultiplier = this._wallThickness;

        this._roomPlaneParser.clearHighlightArea();

        const mapData = this.object.model.getValue<RoomMapData>(RoomObjectVariable.ROOM_MAP_DATA);

        if(!this._roomPlaneParser.initializeFromMapData(mapData)) return;

        this._roomPlaneParser.initializeHighlightArea(this._highlightAreaX, this._highlightAreaY, this._highlightAreaWidth, this._highlightAreaHeight);

        this.createPlanesAndSprites();
    }

    private createPlanesAndSprites(offset: number = 0): void
    {
        const object = this.object;

        if(!object) return;

        const maxX = this.getLandscapeWidth();
        const maxY = this.getLandscapeHeight();

        let landscapeOffsetX = 0;
        let randomSeed = object.model.getValue<number>(RoomObjectVariable.ROOM_RANDOM_SEED);
        let index = offset;
        let lastWall: RoomPlane | null = null;

        while(index < this._roomPlaneParser.planeCount)
        {
            this._highlightPlaneOffsets[index] = -1;
            const location = this._roomPlaneParser.getPlaneLocation(index);
            const leftSide = this._roomPlaneParser.getPlaneLeftSide(index);
            const rightSide = this._roomPlaneParser.getPlaneRightSide(index);
            const secondaryNormals = this._roomPlaneParser.getPlaneSecondaryNormals(index);
            const planeType = this._roomPlaneParser.getPlaneType(index);

            let plane: RoomPlane | null = null;

            if(location && leftSide && rightSide)
            {
                const normal = Vector3d.crossProduct(leftSide, rightSide);

                randomSeed = ToInt32(Math.trunc((randomSeed * 7613) + 517) >>> 0);
                plane = null;

                if(planeType === RoomPlaneData.PLANE_FLOOR)
                {
                    const rawX = ((location.x + leftSide.x) + 0.5);
                    const rawY = ((location.y + rightSide.y) + 0.5);
                    const textureOffsetX = (Math.trunc(rawX) - rawX);
                    const textureOffsetY = (Math.trunc(rawY) - rawY);

                    plane = new RoomPlane(object.getLocation(), location, leftSide, rightSide, RoomPlane.TYPE_FLOOR, true, secondaryNormals, randomSeed, -(textureOffsetX), -(textureOffsetY));

                    plane.color = (normal.z !== 0) ? RoomVisualization.FLOOR_COLOR : ((normal.x !== 0) ? RoomVisualization.FLOOR_COLOR_RIGHT : RoomVisualization.FLOOR_COLOR_LEFT);
                }

                else if(planeType === RoomPlaneData.PLANE_WALL)
                {
                    plane = new RoomPlane(object.getLocation(), location, leftSide, rightSide, RoomPlane.TYPE_WALL, true, secondaryNormals, randomSeed);

                    if((leftSide.length < 1) || (rightSide.length < 1)) plane.hasTexture = false;

                    plane.color = ((normal.x === 0) && (normal.y === 0)) ? RoomVisualization.WALL_COLOR_BORDER : ((normal.y > 0) ? RoomVisualization.WALL_COLOR_TOP : ((normal.y === 0) ? RoomVisualization.WALL_COLOR_SIDE : RoomVisualization.WALL_COLOR_BOTTOM));
                }

                else if(planeType === RoomPlaneData.PLANE_LANDSCAPE)
                {
                    plane = new RoomPlane(object.getLocation(), location, leftSide, rightSide, RoomPlane.TYPE_LANDSCAPE, true, secondaryNormals, randomSeed, landscapeOffsetX, 0, maxX, maxY);

                    if((leftSide.length < 1) || (rightSide.length < 1)) plane.hasTexture = false;

                    plane.color = (normal.y > 0) ? RoomVisualization.LANDSCAPE_COLOR_TOP : (normal.y === 0) ? RoomVisualization.LANDSCAPE_COLOR_SIDE : RoomVisualization.LANDSCAPE_COLOR_BOTTOM;

                    if(lastWall && RoomVisualization.isSameRectangle(lastWall, location, leftSide, rightSide)) plane.occluder = lastWall;

                    landscapeOffsetX = (landscapeOffsetX + leftSide.length);
                }

                if(planeType === RoomPlaneData.PLANE_WALL) lastWall = plane;

                if(plane)
                {
                    plane.maskManager = (this._data?.maskManager ?? null);
                    plane.roomId = object.model?.getValue<string>(RoomObjectVariable.OBJECT_ROOM_ID);

                    let i = 0;

                    while(i < this._roomPlaneParser.getPlaneMaskCount(index))
                    {
                        const maskLeftSideLoc = this._roomPlaneParser.getPlaneMaskLeftSideLoc(index, i);
                        const maskRightSideLoc = this._roomPlaneParser.getPlaneMaskRightSideLoc(index, i);
                        const maskLeftSideLength = this._roomPlaneParser.getPlaneMaskLeftSideLength(index, i);
                        const maskRightSideLength = this._roomPlaneParser.getPlaneMaskRightSideLength(index, i);

                        plane.addRectangleMask(maskLeftSideLoc, maskRightSideLoc, maskLeftSideLength, maskRightSideLength);

                        i++;
                    }

                    this._highlightPlaneOffsets[index] = this._planes.length;
                    this._planes.push(plane);
                }
            }
            else
            {
                return;
            }

            index++;
        }

        this._isPlaneSet = true;
        this.defineSprites();
    }

    private static isSameRectangle(plane: RoomPlane, location: IVector3D, leftSide: IVector3D, rightSide: IVector3D): boolean
    {
        const same = (a: IVector3D, b: IVector3D) => ((a.x === b.x) && (a.y === b.y) && (a.z === b.z));

        return (same(plane.location, location) && same(plane.leftSide, leftSide) && same(plane.rightSide, rightSide));
    }

    // Recreates every plane, e.g. after RoomPlane.DIRECT_DRAW changed.
    public rebuildPlanes(): void
    {
        this.clearPlanes();

        // clearPlanes forgets the plane types and masks, which are only read again when the model changes:
        // without this the new planes came up untextured (white) and without their window holes.
        this.updateModelCounter = -1;
    }

    public initializeHighlightArea(highlightAreaX: number, highlightAreaY: number, highlightAreaWidth: number, highlightAreaHeight: number, highlightFilter: Filter): void
    {
        this.clearHighlightArea();

        this._highlightAreaX = highlightAreaX;
        this._highlightAreaY = highlightAreaY;
        this._highlightAreaWidth = highlightAreaWidth;
        this._highlightAreaHeight = highlightAreaHeight;
        this._highlightFilter = highlightFilter;

        this._roomPlaneParser.initializeHighlightArea(highlightAreaX, highlightAreaY, highlightAreaWidth, highlightAreaHeight);

        this.createPlanesAndSprites(this._planes.length);
        this.reset();
    }

    public clearHighlightArea(): void
    {
        this._highlightAreaX = 0;
        this._highlightAreaY = 0;
        this._highlightAreaWidth = 0;
        this._highlightAreaHeight = 0;

        const totalHighlightedPlanes = this._roomPlaneParser.clearHighlightArea();
        let removedCount = 0;

        let index = this._roomPlaneParser.planeCount;

        while(index < (this._roomPlaneParser.planeCount + totalHighlightedPlanes))
        {
            const planeOffset = this._highlightPlaneOffsets[index];

            if(planeOffset !== -1)
            {
                removedCount = (removedCount + 1);
                this._highlightPlaneOffsets[index] = -1;
            };

            index = (index + 1);
        };

        for(let planeIndex = (this._planes.length - removedCount); planeIndex < this._planes.length; planeIndex++)
        {
            const plane = this._planes[planeIndex];

            if(plane) plane.dispose();
        }

        this._planes = this._planes.slice(0, (this._planes.length - removedCount));
        this.createSprites(this._planes.length);

        this.reset();
    }

    protected defineSprites(): void
    {
        this.createSprites(this._planes.length);

        let planeIndex = 0;

        while(planeIndex < this._planes.length)
        {
            const plane = this._planes[planeIndex];
            const sprite = this.getSprite(planeIndex);

            if(plane && sprite && plane.leftSide && plane.rightSide)
            {
                if((plane.type === RoomPlane.TYPE_WALL) && ((plane.leftSide.length < 1) || (plane.rightSide.length < 1)))
                {
                    sprite.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
                }
                else
                {
                    sprite.alphaTolerance = AlphaTolerance.MATCH_OPAQUE_PIXELS;
                }

                if(plane.type === RoomPlane.TYPE_WALL)
                {
                    sprite.tag = 'plane.wall@' + (planeIndex + 1);
                }

                else if(plane.type === RoomPlane.TYPE_FLOOR)
                {
                    sprite.tag = 'plane.floor@' + (planeIndex + 1);
                }

                else
                {
                    sprite.tag = 'plane@' + (planeIndex + 1);
                }

                sprite.spriteType = RoomObjectSpriteType.ROOM_PLANE;

                if(this._roomPlaneParser.isPlaneTemporaryHighlighter(planeIndex))
                {
                    if(this._highlightFilter) sprite.filters = [ this._highlightFilter ];

                    sprite.skipMouseHandling = true;
                    plane.extraDepth = -100;
                    plane.isHighlighter = true;
                }
                else
                {
                    sprite.filters = [];
                    sprite.skipMouseHandling = false;
                    plane.extraDepth = 0;
                    plane.isHighlighter = false;
                }
            }

            planeIndex++;
        }
    }

    private getLandscapeWidth(): number
    {
        let length = 0;
        let index = 0;

        while(index < this._roomPlaneParser.planeCount)
        {
            const type = this._roomPlaneParser.getPlaneType(index);

            if(type === RoomPlaneData.PLANE_LANDSCAPE)
            {
                const vector = this._roomPlaneParser.getPlaneLeftSide(index);

                if(vector) length += vector.length;
            }

            index++;
        }

        return length;
    }

    private getLandscapeHeight(): number
    {
        let length = 0;
        let index = 0;

        while(index < this._roomPlaneParser.planeCount)
        {
            const type = this._roomPlaneParser.getPlaneType(index);

            if(type === RoomPlaneData.PLANE_LANDSCAPE)
            {
                const vector = this._roomPlaneParser.getPlaneRightSide(index);

                if(vector && (vector.length > length)) length = vector.length;
            }

            index++;
        }

        if(length > 5) length = 5;

        return length;
    }

    protected updatePlaneTypes(floorType: string | null, wallType: string | null, landscapeType: string | null): boolean
    {
        if(floorType !== this._floorType) this._floorType = floorType;
        else floorType = null;

        if(wallType !== this._wallType) this._wallType = wallType;
        else wallType = null;

        if(landscapeType !== this._landscapeType) this._landscapeType = landscapeType;
        else landscapeType = null;

        if(!floorType && !wallType && !landscapeType) return false;

        let index = 0;

        while(index < this._planes.length)
        {
            const plane = this._planes[index];

            if(plane)
            {
                if((plane.type === RoomPlane.TYPE_FLOOR) && floorType)
                {
                    plane.id = floorType;
                }

                else if((plane.type === RoomPlane.TYPE_WALL) && wallType)
                {
                    plane.id = wallType;
                }

                else if((plane.type === RoomPlane.TYPE_LANDSCAPE) && landscapeType)
                {
                    plane.id = landscapeType;
                }
            }

            index++;
        }

        return true;
    }

    private updatePlaneVisibility(floorVisibility: boolean, wallVisibility: boolean, landscapeVisibility: boolean): boolean
    {
        if((floorVisibility === this._typeVisibility[RoomPlane.TYPE_FLOOR]) && (wallVisibility === this._typeVisibility[RoomPlane.TYPE_WALL]) && (landscapeVisibility === this._typeVisibility[RoomPlane.TYPE_LANDSCAPE])) return false;

        this._typeVisibility[RoomPlane.TYPE_FLOOR] = floorVisibility;
        this._typeVisibility[RoomPlane.TYPE_WALL] = wallVisibility;
        this._typeVisibility[RoomPlane.TYPE_LANDSCAPE] = landscapeVisibility;

        // With the walls hidden the whole landscape shows, not just what their holes let through.
        for(const plane of this._planes)
        {
            if(plane && (plane.type === RoomPlane.TYPE_LANDSCAPE)) plane.occluderUsable = wallVisibility;
        }

        this._visiblePlanes = [];
        this._visiblePlaneSpriteNumbers = [];

        return true;
    }

    protected updatePlanes(geometry: IRoomGeometry, geometryUpdate: boolean, timeSinceStartMs: number, needsUpdate: boolean = false): boolean
    {
        if(!geometry || !this.object) return false;

        this._assetUpdateCounter++;

        if(geometryUpdate)
        {
            this._visiblePlanes = [];
            this._visiblePlaneSpriteNumbers = [];
        }

        const hasVisiblePlanes = (this._visiblePlanes.length > 0);

        let visiblePlanes = this._visiblePlanes;

        if(!this._visiblePlanes.length) visiblePlanes = this._planes;

        let depth = 0;
        let updated = false;
        let index = 0;

        while(index < visiblePlanes.length)
        {
            let id = index;

            if(hasVisiblePlanes) id = this._visiblePlaneSpriteNumbers[index];

            const sprite = this.getSprite(id);

            if(sprite)
            {
                const plane = visiblePlanes[index];

                if(plane)
                {
                    sprite.id = plane.uniqueId;

                    if(plane.update(geometry, timeSinceStartMs, needsUpdate))
                    {
                        if(plane.visible)
                        {
                            if(plane.type === RoomPlane.TYPE_FLOOR)
                            {
                                depth = ((plane.relativeDepth + this.floorRelativeDepth) + (id / 1000));
                            }
                            else
                            {
                                depth = ((plane.relativeDepth + this.wallRelativeDepth) + (id / 1000));

                                if((plane.leftSide.length < 1) || (plane.rightSide.length < 1))
                                {
                                    depth = (depth + (RoomVisualization.ROOM_DEPTH_OFFSET * 0.5));
                                }
                            }

                            this.updateSprite(sprite, geometry, plane, `plane ${ id } ${ geometry.scale }`, depth);
                        }

                        updated = true;
                    }

                    if(sprite.visible !== ((plane.visible) && (this._typeVisibility[plane.type])))
                    {
                        sprite.visible = (!(sprite.visible));
                        updated = true;
                    }

                    if(sprite.visible)
                    {
                        if(!hasVisiblePlanes)
                        {
                            this._visiblePlanes.push(plane);
                            this._visiblePlaneSpriteNumbers.push(index);
                        }
                    }
                }
                else
                {
                    sprite.id = 0;

                    if(sprite.visible)
                    {
                        sprite.visible = false;
                        updated = true;
                    }
                }
            }

            index++;
        }

        return updated;
    }

    protected updatePlaneMasks(maskData: RoomMapMaskData): void
    {
        if(!maskData) return;

        this._roomPlaneBitmapMaskParser.initialize(maskData);

        const landscapePlaneIndices: number[] = [];
        const windowMaskPlaneIndices: number[] = [];

        let visibilityChanged = false;
        let index = 0;

        while(index < this._planes.length)
        {
            const plane = this._planes[index];

            if(plane)
            {
                plane.resetBitmapMasks();

                if(plane.type === RoomPlane.TYPE_LANDSCAPE) landscapePlaneIndices.push(index);
            }

            index++;
        }

        for(const mask of this._roomPlaneBitmapMaskParser.masks.values())
        {
            const maskType = this._roomPlaneBitmapMaskParser.getMaskType(mask);
            const maskLocation = this._roomPlaneBitmapMaskParser.getMaskLocation(mask);
            const maskCategory = this._roomPlaneBitmapMaskParser.getMaskCategory(mask);

            // getMaskType is null only for a missing mask, and these come from the parser's own map.
            if(maskLocation && (maskType !== null))
            {
                let i = 0;

                while(i < this._planes.length)
                {
                    const plane = this._planes[i];

                    if((plane.type === RoomPlane.TYPE_WALL) || (plane.type === RoomPlane.TYPE_LANDSCAPE))
                    {
                        if(plane && plane.location && plane.normal)
                        {
                            const relative = Vector3d.dif(maskLocation, plane.location);
                            const planeDistance = Math.abs(Vector3d.scalarProjection(relative, plane.normal));

                            if(planeDistance < 0.01)
                            {
                                if(plane.leftSide && plane.rightSide)
                                {
                                    const leftSideLoc = Vector3d.scalarProjection(relative, plane.leftSide);
                                    const rightSideLoc = Vector3d.scalarProjection(relative, plane.rightSide);

                                    if((plane.type === RoomPlane.TYPE_WALL) || ((plane.type === RoomPlane.TYPE_LANDSCAPE) && (maskCategory === RoomPlaneBitmapMaskData.HOLE)))
                                    {
                                        plane.addBitmapMask(maskType, leftSideLoc, rightSideLoc);
                                    }
                                    else
                                    {
                                        if(plane.type === RoomPlane.TYPE_LANDSCAPE)
                                        {
                                            if(!plane.canBeVisible) visibilityChanged = true;

                                            plane.canBeVisible = true;
                                            plane.addWindowMask(leftSideLoc, rightSideLoc);

                                            windowMaskPlaneIndices.push(i);
                                        }
                                    }
                                }
                            }
                        }
                    }

                    i++;
                }
            }
        }

        index = 0;

        while(index < landscapePlaneIndices.length)
        {
            const planeIndex = landscapePlaneIndices[index];

            if(windowMaskPlaneIndices.indexOf(planeIndex) < 0)
            {
                const plane = this._planes[planeIndex];

                plane.canBeVisible = false;
                visibilityChanged = true;
            }

            index++;
        }

        if(visibilityChanged)
        {
            this._visiblePlanes = [];
            this._visiblePlaneSpriteNumbers = [];
        }
    }

    private updateSprite(sprite: IRoomObjectSprite, geometry: IRoomGeometry, plane: RoomPlane, name: string, relativeDepth: number): void
    {
        const offset = plane.offset;

        sprite.offsetX = -(offset.x);
        sprite.offsetY = -(offset.y);
        sprite.relativeDepth = relativeDepth;
        sprite.color = plane.color;
        sprite.planeDrawData = plane.drawData;
        sprite.texture = plane.planeTexture ?? Texture.EMPTY;
        sprite.name = ((name + '_') + this._assetUpdateCounter);
    }

    public getBoundingRectangle(): Rectangle
    {
        let rectangle = this._boundingRectangle;

        if(!rectangle)
        {
            rectangle = super.getBoundingRectangle();

            this._boundingRectangle = rectangle;
        }

        return new Rectangle(rectangle.x, rectangle.y, rectangle.width, rectangle.height);
    }

    public get planes(): IRoomPlane[]
    {
        const planes: IRoomPlane[] = [];

        for(const plane of this._visiblePlanes) planes.push(plane);

        return planes;
    }

    public get floorRelativeDepth(): number
    {
        return RoomVisualization.ROOM_DEPTH_OFFSET + 0.1;
    }

    public get wallRelativeDepth(): number
    {
        return RoomVisualization.ROOM_DEPTH_OFFSET + 0.5;
    }
}
