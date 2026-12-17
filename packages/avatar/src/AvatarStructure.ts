import { AvatarDirectionAngle, IActionDefinition, IActiveActionData, IAssetAnimation, IAssetManager, IAvatarFigureContainer, IAvatarImage, IAvatarRenderManager, IFigureData, IFigurePartSet, IPartColor, IStructureData } from '@octane/api';
import { Point } from 'pixi.js';
import { AvatarImagePartContainer } from './AvatarImagePartContainer';
import { AvatarRenderManager } from './AvatarRenderManager';
import { ActionDefinition, AvatarActionManager } from './actions';
import { Animation, AnimationManager, AvatarAnimationLayerData } from './animation';
import { AvatarModelGeometry } from './geometry';
import { AnimationAction, AvatarAnimationData, AvatarAnimationFrame, AvatarCanvas, FigureSetData, PartSetsData } from './structure';

export class AvatarStructure
{
    private _renderManager: AvatarRenderManager | null;
    private _geometry: AvatarModelGeometry | null;
    private _figureData: FigureSetData;
    private _partSetsData: PartSetsData;
    private _animationData: AvatarAnimationData;
    private _animationManager: AnimationManager;
    private _mandatorySetTypeIds: { [index: string]: { [index: number]: string[] } };
    private _actionManager: AvatarActionManager | null;
    private _defaultAction: IActionDefinition | null;
    private _figurePartFrameCounts: Map<string, number> = new Map();

    constructor(renderManager: AvatarRenderManager | null)
    {
        this._renderManager = renderManager;
        this._geometry = null;
        this._figureData = new FigureSetData();
        this._partSetsData = new PartSetsData();
        this._animationData = new AvatarAnimationData();
        this._animationManager = new AnimationManager();
        this._mandatorySetTypeIds = {};
        this._actionManager = null;
        this._defaultAction = null;
    }

    public init(): void
    {

    }

    private get geometry(): AvatarModelGeometry
    {
        if(!this._geometry) throw new Error('AvatarStructure has no geometry');

        return this._geometry;
    }

    private get actionManager(): AvatarActionManager
    {
        if(!this._actionManager) throw new Error('AvatarStructure has no actions');

        return this._actionManager;
    }

    public initGeometry(data: any): void
    {
        if(!data) return;

        this._geometry = new AvatarModelGeometry(data);
    }

    public initActions(assets: IAssetManager | null, data: any): void
    {
        if(!data) return;

        this._actionManager = new AvatarActionManager(assets, data);
        this._defaultAction = this._actionManager.getDefaultAction();
    }

    public updateActions(data: any): void
    {
        const actionManager = this.actionManager;

        actionManager.updateActions(data);

        this._defaultAction = actionManager.getDefaultAction();
    }

    public initPartSets(data: any): boolean
    {
        if(!data) return false;

        if(this._partSetsData.parse(data))
        {
            // Part sets without a right or left hand item used to throw here.
            for(const type of [ 'ri', 'li' ])
            {
                const definition = this._partSetsData.getPartDefinition(type);

                if(definition) definition.appendToFigure = true;
            }

            return true;
        }

        return false;
    }

    public initAnimation(data: any): boolean
    {
        if(!data) return false;

        return this._animationData.parse(data);
    }

    public initFigureData(data: IFigureData): boolean
    {
        if(!data) return false;

        return this._figureData.parse(data);
    }

    public injectFigureData(data: IFigureData): void
    {
        this._figureData.injectJSON(data);
    }

    public registerAnimations(assets: IAssetManager, prefix: string = 'fx', maxCount: number = 200): void
    {
        let index = 0;

        while(index < maxCount)
        {
            const collection = assets.getCollection((prefix + index));

            if(collection)
            {
                const animationData = collection.data;

                if(animationData.animations) this._animationManager.registerAnimation(this, animationData.animations);
            }

            index++;
        }
    }

    public registerAnimation(data: { [index: string]: IAssetAnimation } | null): void
    {
        if(!data) return;

        this._animationManager.registerAnimation(this, data);
    }

    public getPartColor(figureContainer: IAvatarFigureContainer, partType: string, colorIndex: number = 0): IPartColor | null
    {
        const colorIds = figureContainer.getPartColorIds(partType);

        if(!colorIds || (colorIds.length < colorIndex)) return null;

        const setType = this._figureData.getSetType(partType);

        if(setType == null) return null;

        const palette = this._figureData.getPalette(setType.paletteID);

        if(!palette) return null;

        return palette.getColor(colorIds[colorIndex]);
    }

    public getBodyPartData(animation: string, frameCount: number, spriteId: string): AvatarAnimationLayerData | null
    {
        const existing = this._animationManager.getAnimation(animation);

        if(!existing) return null;

        return existing.getLayerData(frameCount, spriteId);
    }

    public getAnimation(name: string): Animation | null
    {
        return this._animationManager.getAnimation(name);
    }

    public getActionDefinition(id: string): ActionDefinition | null
    {
        return this.actionManager.getActionDefinition(id);
    }

    public getActionDefinitionWithState(state: string): ActionDefinition | null
    {
        return this.actionManager.getActionDefinitionWithState(state);
    }

    public isMainAvatarSet(setType: string): boolean
    {
        return this.geometry.isMainAvatarSet(setType);
    }

    public sortActions(actions: IActiveActionData[]): IActiveActionData[] | null
    {
        return this.actionManager.sortActions(actions);
    }

    public maxFrames(actions: IActiveActionData[] | null): number
    {
        let maxFrameCount = 0;

        for(const action of (actions ?? []))
        {
            if(!action.definition) continue;

            maxFrameCount = Math.max(maxFrameCount, this._animationData.getFrameCount(action.definition));
        }

        return maxFrameCount;
    }

    public getMandatorySetTypeIds(gender: string, clubLevel: number): string[]
    {
        if(!this._mandatorySetTypeIds[gender])
        {
            this._mandatorySetTypeIds[gender] = [];
        }

        if(this._mandatorySetTypeIds[gender][clubLevel])
        {
            return this._mandatorySetTypeIds[gender][clubLevel];
        }

        this._mandatorySetTypeIds[gender][clubLevel] = this._figureData.getMandatorySetTypeIds(gender, clubLevel);

        return this._mandatorySetTypeIds[gender][clubLevel];
    }

    public getDefaultPartSet(partType: string, gender: string): IFigurePartSet | null
    {
        return this._figureData.getDefaultPartSet(partType, gender);
    }

    public getCanvasOffsets(actions: IActiveActionData[], scale: string, direction: number): number[]
    {
        return this.actionManager.getCanvasOffsets(actions, scale, direction);
    }

    public getCanvas(scale: string, geometryType: string): AvatarCanvas | null
    {
        return this.geometry.getCanvas(scale, geometryType);
    }

    public removeDynamicItems(avatar: IAvatarImage): void
    {
        this.geometry.removeDynamicItems(avatar);
    }

    public getActiveBodyPartIds(action: IActiveActionData, avatar: IAvatarImage): string[]
    {
        let partTypeIds: string[] = [];
        const bodyPartIds: string[] = [];
        const definition = action.definition;

        if(!definition) return bodyPartIds;

        const geometryType = definition.geometryType;

        if(definition.isAnimation)
        {
            const animationKey = ((definition.state + '.') + action.actionParameter);
            const animation = this._animationManager.getAnimation(animationKey);

            if(animation)
            {
                partTypeIds = animation.getAnimatedBodyPartIds(0, action.overridingAction);

                if(animation.hasAddData())
                {
                    const dynamicPart = {
                        id: '',
                        x: 0,
                        y: 0,
                        z: 0,
                        radius: 0.01,
                        nx: 0,
                        ny: 0,
                        nz: -1,
                        double: 1
                    };

                    const partSetDefinition = {
                        setType: ''
                    };

                    for(const addData of animation.addData)
                    {
                        const bodyPart = this.geometry.getBodyPart(geometryType, addData.align);

                        if(bodyPart)
                        {
                            dynamicPart.id = addData.id;
                            bodyPart.addPart(dynamicPart, avatar);

                            partSetDefinition.setType = addData.id;

                            const partDefinition = this._partSetsData.addPartDefinition(partSetDefinition);
                            partDefinition.appendToFigure = true;

                            if(addData.base === '') partDefinition.staticId = 1;

                            if(bodyPartIds.indexOf(bodyPart.id) === -1) bodyPartIds.push(bodyPart.id);
                        }
                    }
                }
            }

            for(const partTypeId of partTypeIds)
            {
                const bodyPart = this.geometry.getBodyPart(geometryType, partTypeId);

                if(bodyPart && (bodyPartIds.indexOf(bodyPart.id) === -1)) bodyPartIds.push(bodyPart.id);
            }

            if(bodyPartIds.length === 0)
            {
                partTypeIds = this._partSetsData.getActiveParts(definition);

                for(const partType of partTypeIds)
                {
                    const bodyPart = this.geometry.getBodyPartOfItem(geometryType, partType, avatar);

                    if(bodyPart && (bodyPartIds.indexOf(bodyPart.id) === -1)) bodyPartIds.push(bodyPart.id);
                }
            }
        }
        else
        {
            partTypeIds = this._partSetsData.getActiveParts(definition);

            for(const partType of partTypeIds)
            {
                const bodyPart = this.geometry.getBodyPartOfItem(geometryType, partType, avatar);

                if(bodyPart && (bodyPartIds.indexOf(bodyPart.id) === -1)) bodyPartIds.push(bodyPart.id);
            }
        }

        return bodyPartIds;
    }

    public getBodyPartsUnordered(avatarSet: string): string[]
    {
        return this.geometry.getBodyPartIdsInAvatarSet(avatarSet);
    }

    public getBodyParts(avatarSet: string, geometryType: string, direction: number): string[]
    {
        const angle = AvatarDirectionAngle.DIRECTION_TO_ANGLE[direction];

        return this.geometry.getBodyPartsAtAngle(avatarSet, angle, geometryType);
    }

    public getFrameBodyPartOffset(action: IActiveActionData, direction: number, frameCount: number, bodyPartId: string): Point
    {
        const animationAction = (action.definition ? this._animationData.getAction(action.definition) : null);

        if(animationAction) return animationAction.getFrameBodyPartOffset(direction, frameCount, bodyPartId);

        return AnimationAction.DEFAULT_OFFSET;
    }

    public getParts(bodyPartId: string, figureContainer: IAvatarFigureContainer, action: IActiveActionData, geometryType: string, direction: number, removes: string[], avatar: IAvatarImage, itemOverrides: Map<string, string> | null = null): AvatarImagePartContainer[]
    {
        let actionDefinition: IActionDefinition | null = null;
        let animationFrames: AvatarAnimationFrame[] = [];
        let partColor: IPartColor | null = null;

        const definition = action?.definition;

        if(!action || !definition) return [];

        let activePartTypes = this._partSetsData.getActiveParts(definition);
        let activePartTypesCopied = false;
        const partContainers: AvatarImagePartContainer[] = [];
        let defaultFrames: any[] = [0];
        const animationAction = this._animationData.getAction(definition);

        if(definition.isAnimation)
        {
            const animationKey = ((definition.state + '.') + action.actionParameter);
            const spriteAnimation = this._animationManager.getAnimation(animationKey);

            if(spriteAnimation)
            {
                defaultFrames = this.getPopulatedArray(spriteAnimation.frameCount(action.overridingAction));

                for(const animatedPartId of spriteAnimation.getAnimatedBodyPartIds(0, action.overridingAction))
                {
                    if(animatedPartId === bodyPartId)
                    {
                        const geometryBodyPart = this.geometry.getBodyPart(geometryType, animatedPartId);

                        if(geometryBodyPart)
                        {
                            for(const dynamicPart of geometryBodyPart.getDynamicParts(avatar))
                            {
                                if(!activePartTypesCopied)
                                {
                                    activePartTypes = activePartTypes.slice();
                                    activePartTypesCopied = true;
                                }

                                activePartTypes.push(dynamicPart.id);
                            }
                        }
                    }
                }
            }
        }

        const visiblePartTypes = this.geometry.getParts(geometryType, bodyPartId, direction, activePartTypes, avatar);
        const figurePartTypeIds = figureContainer.getPartTypeIds();
        const mainAction = avatar?.getMainAction?.();
        const isSittingPosture = (mainAction?.definition?.assetPartDefinition === 'sit')
            || (definition.assetPartDefinition === 'sit');
        const isRidingPosture = (avatar?.getEffectId?.() === 77);
        const hidePetPart = isSittingPosture || isRidingPosture;

        for(const figurePartType of figurePartTypeIds)
        {
            if(itemOverrides)
            {
                if(itemOverrides.get(figurePartType)) continue;
            }

            const partSetId = figureContainer.getPartSetId(figurePartType);
            const partColorIds = figureContainer.getPartColorIds(figurePartType);
            const setType = this._figureData.getSetType(figurePartType);

            if(setType)
            {
                const palette = this._figureData.getPalette(setType.paletteID);

                if(palette)
                {
                    const figurePartSet = setType.getPartSet(partSetId);

                    if(figurePartSet)
                    {
                        removes = removes.concat(figurePartSet.hiddenLayers);

                        let petHasVisibleSit = false;

                        if(isSittingPosture && figurePartType === 'pt')
                        {
                            for(const fp of figurePartSet.parts)
                            {
                                if(fp.type === 'pt')
                                {
                                    for(const dir of ['0', '2'])
                                    {
                                        const assetName = 'h_sit_pt_' + fp.id + '_' + dir + '_0';
                                        const testAsset = (this._renderManager?.getAssetByName(assetName) ?? null);

                                        if(testAsset && testAsset.width > 1 && testAsset.height > 1 && testAsset.source === assetName)
                                        {
                                            const stdName = 'h_std_pt_' + fp.id + '_' + dir + '_0';
                                            const stdAsset = (this._renderManager?.getAssetByName(stdName) ?? null);

                                            if(!stdAsset || stdAsset.source !== assetName)
                                            {
                                                petHasVisibleSit = true;
                                                break;
                                            }
                                        }
                                    }

                                    break;
                                }
                            }
                        }

                        for(const figurePart of figurePartSet.parts)
                        {
                            if(hidePetPart && figurePartType === 'pt')
                            {
                                if(petHasVisibleSit && figurePart.type !== 'pt') continue;
                                if(!petHasVisibleSit) continue;
                            }
                            if(visiblePartTypes.indexOf(figurePart.type) > -1)
                            {
                                if(animationAction)
                                {
                                    const animationPart = animationAction.getPart(figurePart.type);

                                    if(animationPart)
                                    {
                                        animationFrames = animationPart.frames;
                                    }
                                    else
                                    {
                                        animationFrames = this.getFigurePartFrames(definition.assetPartDefinition, figurePart.type, figurePart.id, direction, defaultFrames);
                                    }
                                }
                                else
                                {
                                    animationFrames = this.getFigurePartFrames(definition.assetPartDefinition, figurePart.type, figurePart.id, direction, defaultFrames);
                                }

                                actionDefinition = definition;

                                if(activePartTypes.indexOf(figurePart.type) === -1) actionDefinition = this._defaultAction;

                                const partDefinition = this._partSetsData.getPartDefinition(figurePart.type);

                                let flippedPartType = (!partDefinition) ? figurePart.type : partDefinition.flippedSetType;

                                if(!flippedPartType || (flippedPartType === '')) flippedPartType = figurePart.type;

                                if(partColorIds && (partColorIds.length > (figurePart.colorLayerIndex - 1)))
                                {
                                    partColor = palette.getColor(partColorIds[(figurePart.colorLayerIndex - 1)]);
                                }

                                const isColorable = (figurePart.colorLayerIndex > 0);
                                const container = new AvatarImagePartContainer(bodyPartId, figurePart.type, figurePart.id.toString(), partColor, animationFrames, actionDefinition, isColorable, figurePart.paletteMap, flippedPartType);

                                partContainers.push(container);
                            }
                        }
                    }
                }
            }
        }

        const sortedContainers: AvatarImagePartContainer[] = [];

        for(const visiblePartType of visiblePartTypes)
        {
            let overrideColor: IPartColor | null = null;
            let partFound = false;

            const hasItemOverride = ((itemOverrides) && (itemOverrides.get(visiblePartType)));

            for(const container of partContainers)
            {
                if(container.partType === visiblePartType)
                {
                    if(hasItemOverride)
                    {
                        overrideColor = container.color;
                    }
                    else
                    {
                        partFound = true;

                        if(removes.indexOf(visiblePartType) === -1) sortedContainers.push(container);
                    }
                }
            }

            if(!partFound)
            {
                if(hasItemOverride)
                {
                    const itemId = (itemOverrides?.get(visiblePartType) ?? '');

                    let charCodeSum = 0;
                    let charIndex = 0;

                    while(charIndex < itemId.length)
                    {
                        charCodeSum = (charCodeSum + itemId.charCodeAt(charIndex));
                        charIndex++;
                    }

                    if(animationAction)
                    {
                        const animationPart = animationAction.getPart(visiblePartType);

                        if(animationPart)
                        {
                            animationFrames = animationPart.frames;
                        }
                        else
                        {
                            animationFrames = defaultFrames;
                        }
                    }
                    else
                    {
                        animationFrames = defaultFrames;
                    }

                    const container = new AvatarImagePartContainer(bodyPartId, visiblePartType, itemId, overrideColor, animationFrames, definition, (!(overrideColor == null)), -1, visiblePartType, false, 1);

                    sortedContainers.push(container);
                }
                else
                {
                    if(activePartTypes.indexOf(visiblePartType) > -1)
                    {
                        const ownerBodyPart = this.geometry.getBodyPartOfItem(geometryType, visiblePartType, avatar);

                        // A part no body part owns, or one without a part definition, used to throw here.
                        if(!ownerBodyPart || (bodyPartId !== ownerBodyPart.id))
                        {
                            //
                        }
                        else
                        {
                            const partDefinition = this._partSetsData.getPartDefinition(visiblePartType);

                            const isBlended = false;
                            const blendFactor = 1;

                            if(partDefinition && partDefinition.appendToFigure)
                            {
                                let partId = '1';

                                if(action.actionParameter !== '')
                                {
                                    partId = action.actionParameter;
                                }

                                if(partDefinition.hasStaticId())
                                {
                                    partId = partDefinition.staticId.toString();
                                }

                                if(animationAction)
                                {
                                    const animationPart = animationAction.getPart(visiblePartType);

                                    if(animationPart)
                                    {
                                        animationFrames = animationPart.frames;
                                    }
                                    else
                                    {
                                        animationFrames = defaultFrames;
                                    }
                                }
                                else
                                {
                                    animationFrames = defaultFrames;
                                }

                                const container = new AvatarImagePartContainer(bodyPartId, visiblePartType, partId, null, animationFrames, definition, false, -1, visiblePartType, isBlended, blendFactor);

                                sortedContainers.push(container);
                            }
                        }
                    }
                }
            }
        }

        return sortedContainers;
    }

    private getFigurePartFrames(assetPartDefinition: string, partType: string, partId: number, direction: number, defaultFrames: any[]): any[]
    {
        if(defaultFrames && (defaultFrames.length > 1)) return defaultFrames;

        const assetDirection = ((direction > 3) && (direction < 7)) ? (6 - direction) : direction;
        const key = `${ assetPartDefinition }_${ partType }_${ partId }_${ assetDirection }`;

        let count = this._figurePartFrameCounts.get(key);

        if(count === undefined)
        {
            const baseName = `h_${ assetPartDefinition }_${ partType }_${ partId }_${ assetDirection }_`;

            const renderManager = this._renderManager;

            if(!renderManager || !renderManager.getAssetByName(`${ baseName }0`)) return defaultFrames;

            count = 1;

            while((count < 24) && renderManager.getAssetByName(`${ baseName }${ count }`)) count++;

            this._figurePartFrameCounts.set(key, count);
        }

        return ((count > 1) ? this.getPopulatedArray(count) : defaultFrames);
    }

    private getPopulatedArray(count: number): number[]
    {
        const result: number[] = [];

        let index = 0;

        while(index < count)
        {
            result.push(index);

            index++;
        }

        return result;
    }

    public getItemIds(): string[]
    {
        if(this._actionManager)
        {
            const carryItem = this._actionManager.getActionDefinition('CarryItem');

            // Actions without CarryItem used to throw here.
            if(!carryItem) return [];

            const itemIds: string[] = [];

            for(const value of carryItem.params.values()) itemIds.push(value);

            return itemIds;
        }

        return [];
    }

    public get renderManager(): IAvatarRenderManager | null
    {
        return this._renderManager;
    }

    public get figureData(): IStructureData
    {
        return this._figureData;
    }

    public get partData(): PartSetsData
    {
        return this._partSetsData;
    }

    public get animationManager(): AnimationManager
    {
        return this._animationManager;
    }
}
