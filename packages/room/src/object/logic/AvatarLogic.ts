
import { AvatarAction, IRoomGeometry, IRoomObjectModel, IVector3D, MouseEventType, RoomObjectVariable } from '@octane/api';
import { RoomObjectFurnitureActionEvent, RoomObjectMouseEvent, RoomObjectMoveEvent, RoomSpriteMouseEvent } from '@octane/events';
import { GetLiveTickerTime, GetTickerTime, Vector3d } from '@octane/utils';
import { ObjectAvatarBlockedUpdateMessage, ObjectAvatarCarryObjectUpdateMessage, ObjectAvatarChatUpdateMessage, ObjectAvatarDanceUpdateMessage, ObjectAvatarEffectUpdateMessage, ObjectAvatarExpressionUpdateMessage, ObjectAvatarFigureUpdateMessage, ObjectAvatarFlatControlUpdateMessage, ObjectAvatarGestureUpdateMessage, ObjectAvatarGuideStatusUpdateMessage, ObjectAvatarHabbiconUpdateMessage, ObjectAvatarMutedUpdateMessage, ObjectAvatarOwnMessage, ObjectAvatarPlayerValueUpdateMessage, ObjectAvatarPlayingGameUpdateMessage, ObjectAvatarPostureUpdateMessage, ObjectAvatarSelectedMessage, ObjectAvatarSignUpdateMessage, ObjectAvatarSleepUpdateMessage, ObjectAvatarTypingUpdateMessage, ObjectAvatarUpdateMessage, ObjectAvatarUseObjectUpdateMessage, ObjectFurnitureHighlightUpdateMessage, ObjectFurnitureTransparencyUpdateMessage, RoomObjectUpdateMessage } from '../../messages';
import { HabbiconAssetManager } from '../visualization/avatar/additions/HabbiconAssetManager';
import { MovingObjectLogic } from './MovingObjectLogic';
import { WiredFurnitureEffectState } from './furniture/WiredFurnitureEffectState';

export class AvatarLogic extends MovingObjectLogic
{
    private static MAX_HAND_ID: number = 999999999;
    private static MAX_HAND_USE_ID: number = 999;
    private static EFFECT_TYPE_SPLASH: number = 28;
    private static EFFECT_SPLASH_LENGTH: number = 500;
    private static EFFECT_TYPE_SWIM: number = 29;
    private static EFFECT_TYPE_SPLASH_DARK: number = 184;
    private static EFFECT_TYPE_SWIM_DARK: number = 185;
    private static HABBICON_VISIBLE_DURATION_MS: number = 6000;
    private static HABBICON_SPIN_DURATION_MS: number = 3200;
    private static HABBICON_SPIN_STEP_MS: number = 100;
    private static HABBICON_SPIN_STEP_DEGREES: number = -45;

    private _selected: boolean;
    private _reportedLocation: IVector3D | null;
    private _effectChangeTimeStamp: number;
    private _newEffect: number;
    private _blinkingStartTimestamp: number;
    private _blinkingEndTimestamp: number;
    private _talkingEndTimestamp: number;
    private _talkingPauseStartTimestamp: number;
    private _talkingPauseEndTimestamp: number;
    private _carryObjectStartTimestamp: number;
    private _carryObjectEndTimestamp: number;
    private _allowUseCarryObject: boolean;
    private _animationEndTimestamp: number;
    private _signEndTimestamp: number;
    private _gestureEndTimestamp: number;
    private _numberValueEndTimestamp: number;
    private _habbiconEndTimestamp: number;
    private _habbiconSpinStartTimestamp: number;
    private _habbiconSpinEndTimestamp: number;
    private _habbiconSpinOffset: number;
    private _pendingSpinHabbiconId: number;

    constructor()
    {
        super();

        this._selected = false;
        this._reportedLocation = null;
        this._effectChangeTimeStamp = 0;
        this._newEffect = 0;
        this._blinkingStartTimestamp = GetTickerTime() + this.randomBlinkStartTimestamp();
        this._blinkingEndTimestamp = 0;
        this._talkingEndTimestamp = 0;
        this._talkingPauseStartTimestamp = 0;
        this._talkingPauseEndTimestamp = 0;
        this._carryObjectStartTimestamp = 0;
        this._carryObjectEndTimestamp = 0;
        this._allowUseCarryObject = false;
        this._animationEndTimestamp = 0;
        this._signEndTimestamp = 0;
        this._gestureEndTimestamp = 0;
        this._numberValueEndTimestamp = 0;
        this._habbiconEndTimestamp = 0;
        this._habbiconSpinStartTimestamp = 0;
        this._habbiconSpinEndTimestamp = 0;
        this._habbiconSpinOffset = 0;
        this._pendingSpinHabbiconId = 0;
    }

    public getEventTypes(): string[]
    {
        const types = [RoomObjectMouseEvent.CLICK, RoomObjectMouseEvent.DOUBLE_CLICK, RoomObjectMoveEvent.POSITION_CHANGED, RoomObjectMouseEvent.MOUSE_ENTER, RoomObjectMouseEvent.MOUSE_LEAVE, RoomObjectFurnitureActionEvent.MOUSE_BUTTON, RoomObjectFurnitureActionEvent.MOUSE_ARROW];

        return this.mergeTypes(super.getEventTypes(), types);
    }

    public dispose(): void
    {
        if(this._selected && this.object)
        {
            if(this.eventDispatcher) this.eventDispatcher.dispatchEvent(new RoomObjectMoveEvent(RoomObjectMoveEvent.OBJECT_REMOVED, this.object));
        }

        super.dispose();

        this._reportedLocation = null;
    }

    public update(time: number): void
    {
        super.update(time);

        this._wiredEffectTime = time;

        if(this._wiredEffectState && this.object && this.object.model) this._wiredEffectState.update(time, this.object.model);

        if(this._selected && this.object)
        {
            if(this.eventDispatcher)
            {
                const location = this.object.getLocation();

                if(((!this._reportedLocation || (this._reportedLocation.x !== location.x)) || (this._reportedLocation.y !== location.y)) || (this._reportedLocation.z !== location.z))
                {
                    if(!this._reportedLocation) this._reportedLocation = new Vector3d();

                    this._reportedLocation.assign(location);

                    this.eventDispatcher.dispatchEvent(new RoomObjectMoveEvent(RoomObjectMoveEvent.POSITION_CHANGED, this.object));
                }
            }
        }

        const model = this.object && this.object.model;

        if(model) this.updateModel(this.time, model);
    }

    private updateModel(time: number, model: IRoomObjectModel): void
    {
        if(this._talkingEndTimestamp > 0)
        {
            if(time > this._talkingEndTimestamp)
            {
                model.setValue(RoomObjectVariable.FIGURE_TALK, 0);

                this._talkingEndTimestamp = 0;
                this._talkingPauseStartTimestamp = 0;
                this._talkingPauseEndTimestamp = 0;
            }
            else
            {
                if(!this._talkingPauseEndTimestamp && !this._talkingPauseStartTimestamp)
                {
                    this._talkingPauseStartTimestamp = time + this.randomTalkingPauseStartTimestamp();
                    this._talkingPauseEndTimestamp = this._talkingPauseStartTimestamp + this.randomTalkingPauseEndTimestamp();
                }
                else
                {
                    if((this._talkingPauseStartTimestamp > 0) && (time > this._talkingPauseStartTimestamp))
                    {
                        model.setValue(RoomObjectVariable.FIGURE_TALK, 0);

                        this._talkingPauseStartTimestamp = 0;
                    }
                    else
                    {
                        if((this._talkingPauseEndTimestamp > 0) && (time > this._talkingPauseEndTimestamp))
                        {
                            model.setValue(RoomObjectVariable.FIGURE_TALK, 1);

                            this._talkingPauseEndTimestamp = 0;
                        }
                    }
                }
            }
        }

        if((this._animationEndTimestamp > 0) && (time > this._animationEndTimestamp))
        {
            model.setValue(RoomObjectVariable.FIGURE_EXPRESSION, 0);

            this._animationEndTimestamp = 0;
        }

        if((this._gestureEndTimestamp > 0) && (time > this._gestureEndTimestamp))
        {
            model.setValue(RoomObjectVariable.FIGURE_GESTURE, 0);

            this._gestureEndTimestamp = 0;
        }

        if((this._signEndTimestamp > 0) && (time > this._signEndTimestamp))
        {
            model.setValue(RoomObjectVariable.FIGURE_SIGN, -1);

            this._signEndTimestamp = 0;
        }

        if(this._carryObjectEndTimestamp > 0)
        {
            if(time > this._carryObjectEndTimestamp)
            {
                model.setValue(RoomObjectVariable.FIGURE_CARRY_OBJECT, 0);
                model.setValue(RoomObjectVariable.FIGURE_USE_OBJECT, 0);

                this._carryObjectStartTimestamp = 0;
                this._carryObjectEndTimestamp = 0;
                this._allowUseCarryObject = false;
            }
        }

        if(this._allowUseCarryObject)
        {
            if((time - this._carryObjectStartTimestamp) > 5000)
            {
                if(((time - this._carryObjectStartTimestamp) % 10000) < 1000)
                {
                    model.setValue(RoomObjectVariable.FIGURE_USE_OBJECT, 1);
                }
                else
                {
                    model.setValue(RoomObjectVariable.FIGURE_USE_OBJECT, 0);
                }
            }
        }

        if((this._blinkingStartTimestamp > -1) && (time > this._blinkingStartTimestamp))
        {
            model.setValue(RoomObjectVariable.FIGURE_BLINK, 1);

            this._blinkingStartTimestamp = time + this.randomBlinkStartTimestamp();
            this._blinkingEndTimestamp = time + this.randomBlinkEndTimestamp();
        }

        if((this._blinkingEndTimestamp > 0) && (time > this._blinkingEndTimestamp))
        {
            model.setValue(RoomObjectVariable.FIGURE_BLINK, 0);

            this._blinkingEndTimestamp = 0;
        }

        if((this._effectChangeTimeStamp > 0) && (time > this._effectChangeTimeStamp))
        {
            model.setValue(RoomObjectVariable.FIGURE_EFFECT, this._newEffect);

            this._effectChangeTimeStamp = 0;
        }

        if((this._numberValueEndTimestamp > 0) && (time > this._numberValueEndTimestamp))
        {
            model.setValue(RoomObjectVariable.FIGURE_NUMBER_VALUE, 0);

            this._numberValueEndTimestamp = 0;
        }

        if((this._habbiconEndTimestamp > 0) && (time > this._habbiconEndTimestamp))
        {
            model.setValue(RoomObjectVariable.FIGURE_HABBICON, 0);
            model.setValue(RoomObjectVariable.FIGURE_HABBICON_TRIGGER_SEQUENCE, 0);
            this.clearHabbiconSpin(model);
            this._habbiconEndTimestamp = 0;
        }

        if(this._pendingSpinHabbiconId > 0)
        {
            this.updateHabbiconSpinForHabbicon(this._pendingSpinHabbiconId, this._habbiconSpinStartTimestamp || time, model);
        }

        this.updateHabbiconSpin(time, model);
    }

    private _wiredEffectState: WiredFurnitureEffectState | null = null;
    private _wiredEffectTime: number = 0;

    private getWiredEffectState(): WiredFurnitureEffectState
    {
        if(!this._wiredEffectState) this._wiredEffectState = new WiredFurnitureEffectState();

        return this._wiredEffectState;
    }

    private getWiredEffectTime(): number
    {
        return (this._wiredEffectTime > 0) ? this._wiredEffectTime : GetTickerTime();
    }

    private processWiredEffectMessage(message: RoomObjectUpdateMessage): boolean
    {
        if(!this.object) return false;

        if(message instanceof ObjectFurnitureTransparencyUpdateMessage)
        {
            this.getWiredEffectState().setTransparency(message.transparency, message.allowClickThrough, message.easingMode, message.initialize, this.getWiredEffectTime(), this.object.model);

            return true;
        }

        if(message instanceof ObjectFurnitureHighlightUpdateMessage)
        {
            this.getWiredEffectState().setHighlight(message.highlightType, message.strength, message.color, message.animationMode, message.easingMode, message.initialize, this.getWiredEffectTime(), this.object.model);

            return true;
        }

        return false;
    }

    public processUpdateMessage(message: RoomObjectUpdateMessage): void
    {
        if(!message || !this.object) return;

        if(this.processWiredEffectMessage(message)) return;

        super.processUpdateMessage(message);

        const model = this.object && this.object.model;

        if(!model) return;

        if(message instanceof ObjectAvatarPostureUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_POSTURE, message.postureType);
            model.setValue(RoomObjectVariable.FIGURE_POSTURE_PARAMETER, message.parameter);

            return;
        }

        if(message instanceof ObjectAvatarChatUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_TALK, 1);

            this._talkingEndTimestamp = (GetLiveTickerTime(this.time) + (message.numberOfWords * 1000));

            return;
        }

        if(message instanceof ObjectAvatarTypingUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_IS_TYPING, message.isTyping ? 1 : 0);

            return;
        }

        if(message instanceof ObjectAvatarMutedUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_IS_MUTED, (message.isMuted ? 1 : 0));

            return;
        }

        if(message instanceof ObjectAvatarBlockedUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_IS_BLOCKED, (message.isBlocked ? 1 : 0));

            return;
        }

        if(message instanceof ObjectAvatarPlayingGameUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_IS_PLAYING_GAME, (message.isPlayingGame ? 1 : 0));

            return;
        }

        if(message instanceof ObjectAvatarUpdateMessage)
        {
            model.setValue(RoomObjectVariable.HEAD_DIRECTION, message.headDirection);
            model.setValue(RoomObjectVariable.FIGURE_CAN_STAND_UP, message.canStandUp);
            model.setValue(RoomObjectVariable.FIGURE_VERTICAL_OFFSET, message.baseY);

            return;
        }

        if(message instanceof ObjectAvatarGestureUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_GESTURE, message.gesture);

            this._gestureEndTimestamp = (GetLiveTickerTime(this.time) + 3000);

            return;
        }

        if(message instanceof ObjectAvatarExpressionUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_EXPRESSION, message.expressionType);

            this._animationEndTimestamp = AvatarAction.getExpressionTimeout(model.getValue<number>(RoomObjectVariable.FIGURE_EXPRESSION));

            if(this._animationEndTimestamp > -1) this._animationEndTimestamp += GetLiveTickerTime(this.time);

            return;
        }

        if(message instanceof ObjectAvatarDanceUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_DANCE, message.danceStyle);

            return;
        }

        if(message instanceof ObjectAvatarSleepUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_SLEEP, message.isSleeping ? 1 : 0);

            if(message.isSleeping) this._blinkingStartTimestamp = -1;
            else this._blinkingStartTimestamp = (GetLiveTickerTime(this.time) + this.randomBlinkStartTimestamp());

            return;
        }

        // The guide marker over the avatar: AvatarVisualization reads this value, nothing stored it before.
        if(message instanceof ObjectAvatarGuideStatusUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_GUIDE_STATUS, message.guideStatus);

            return;
        }

        if(message instanceof ObjectAvatarPlayerValueUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_NUMBER_VALUE, message.value);

            this._numberValueEndTimestamp = (GetLiveTickerTime(this.time) + 3000);

            return;
        }

        if(message instanceof ObjectAvatarHabbiconUpdateMessage)
        {
            const now = GetLiveTickerTime(this.time);

            model.setValue(RoomObjectVariable.FIGURE_HABBICON, message.habbiconId);
            model.setValue(RoomObjectVariable.FIGURE_HABBICON_TRIGGER_SEQUENCE, now);
            this._habbiconEndTimestamp = now + AvatarLogic.HABBICON_VISIBLE_DURATION_MS;
            this.updateHabbiconSpinForHabbicon(message.habbiconId, now, model);

            return;
        }

        if(message instanceof ObjectAvatarEffectUpdateMessage)
        {
            this.updateAvatarEffect(message.effect, message.delayMilliseconds, model);

            return;
        }

        if(message instanceof ObjectAvatarCarryObjectUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_CARRY_OBJECT, message.itemType);
            model.setValue(RoomObjectVariable.FIGURE_USE_OBJECT, 0);

            if(message.itemType === 0)
            {
                this._carryObjectStartTimestamp = 0;
                this._carryObjectEndTimestamp = 0;
                this._allowUseCarryObject = false;
            }
            else
            {
                this._carryObjectStartTimestamp = GetLiveTickerTime(this.time);

                if(message.itemType < AvatarLogic.MAX_HAND_ID)
                {
                    this._carryObjectEndTimestamp = 0;
                    this._allowUseCarryObject = message.itemType <= AvatarLogic.MAX_HAND_USE_ID;
                }
                else
                {
                    this._carryObjectEndTimestamp = this._carryObjectStartTimestamp + 1500;
                    this._allowUseCarryObject = false;
                }
            }

            return;
        }

        if(message instanceof ObjectAvatarUseObjectUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_USE_OBJECT, message.itemType);

            return;
        }

        if(message instanceof ObjectAvatarSignUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE_SIGN, message.signType);

            this._signEndTimestamp = (GetLiveTickerTime(this.time) + 5000);

            return;
        }

        if(message instanceof ObjectAvatarFlatControlUpdateMessage)
        {
            // As AIR does: a level is stored only when it is a number from 0 to 5, anything else (the "no level"
            // every status packet sends) is 0, so an avatar does not count as changed on every status.
            const level = Number(message.level);

            model.setValue(RoomObjectVariable.FIGURE_FLAT_CONTROL, ((Number.isFinite(level) && (level >= 0) && (level <= 5)) ? level : 0));

            return;
        }

        if(message instanceof ObjectAvatarFigureUpdateMessage)
        {
            model.setValue(RoomObjectVariable.FIGURE, message.figure);
            model.setValue(RoomObjectVariable.GENDER, message.gender);

            return;
        }

        if(message instanceof ObjectAvatarSelectedMessage)
        {
            this._selected = message.selected;
            this._reportedLocation = null;

            return;
        }

        if(message instanceof ObjectAvatarOwnMessage)
        {
            model.setValue(RoomObjectVariable.OWN_USER, 1);

            return;
        }
    }

    private updateHabbiconSpinForHabbicon(habbiconId: number, startedAt: number, model: IRoomObjectModel): void
    {
        const nameKey = HabbiconAssetManager.getInstance().getNameKey(habbiconId);

        if(!nameKey)
        {
            this._pendingSpinHabbiconId = habbiconId;

            if(!this._habbiconSpinStartTimestamp) this._habbiconSpinStartTimestamp = startedAt;

            return;
        }

        this._pendingSpinHabbiconId = 0;

        if(nameKey === HabbiconAssetManager.SPINNING_DUCK_NAME)
        {
            this._habbiconSpinStartTimestamp = startedAt;
            this._habbiconSpinEndTimestamp = startedAt + AvatarLogic.HABBICON_SPIN_DURATION_MS;
            this.setHabbiconSpinOffset(0, model);
            return;
        }

        this.clearHabbiconSpin(model);
    }

    private updateHabbiconSpin(time: number, model: IRoomObjectModel): void
    {
        if(this._habbiconSpinEndTimestamp <= 0) return;

        if(time >= this._habbiconSpinEndTimestamp)
        {
            this.clearHabbiconSpin(model);
            return;
        }

        const offset = (Math.trunc((time - this._habbiconSpinStartTimestamp) / AvatarLogic.HABBICON_SPIN_STEP_MS) * AvatarLogic.HABBICON_SPIN_STEP_DEGREES) % 360;

        this.setHabbiconSpinOffset(offset, model);
    }

    private setHabbiconSpinOffset(offset: number, model: IRoomObjectModel): void
    {
        if(this._habbiconSpinOffset === offset) return;

        this._habbiconSpinOffset = offset;
        model.setValue(RoomObjectVariable.FIGURE_HABBICON_SPIN_OFFSET, offset);
    }

    private clearHabbiconSpin(model: IRoomObjectModel): void
    {
        this._pendingSpinHabbiconId = 0;
        this._habbiconSpinStartTimestamp = 0;
        this._habbiconSpinEndTimestamp = 0;
        this.setHabbiconSpinOffset(0, model);
    }

    private updateAvatarEffect(effect: number, delay: number, model: IRoomObjectModel): void
    {
        if(effect === AvatarLogic.EFFECT_TYPE_SPLASH)
        {
            this._effectChangeTimeStamp = (GetLiveTickerTime() + AvatarLogic.EFFECT_SPLASH_LENGTH);
            this._newEffect = AvatarLogic.EFFECT_TYPE_SWIM;
        }

        else if(effect === AvatarLogic.EFFECT_TYPE_SPLASH_DARK)
        {
            this._effectChangeTimeStamp = (GetLiveTickerTime() + AvatarLogic.EFFECT_SPLASH_LENGTH);
            this._newEffect = AvatarLogic.EFFECT_TYPE_SWIM_DARK;
        }

        else if(model.getValue<number>(RoomObjectVariable.FIGURE_EFFECT) === AvatarLogic.EFFECT_TYPE_SWIM)
        {
            this._effectChangeTimeStamp = (GetLiveTickerTime() + AvatarLogic.EFFECT_SPLASH_LENGTH);
            this._newEffect = effect;

            effect = AvatarLogic.EFFECT_TYPE_SPLASH;
        }

        else if(model.getValue<number>(RoomObjectVariable.FIGURE_EFFECT) === AvatarLogic.EFFECT_TYPE_SWIM_DARK)
        {
            this._effectChangeTimeStamp = (GetLiveTickerTime() + AvatarLogic.EFFECT_SPLASH_LENGTH);
            this._newEffect = effect;

            effect = AvatarLogic.EFFECT_TYPE_SPLASH_DARK;
        }

        else if(delay === 0)
        {
            this._effectChangeTimeStamp = 0;
        }

        else
        {
            this._effectChangeTimeStamp = (GetLiveTickerTime() + delay);
            this._newEffect = effect;

            return;
        }

        model.setValue(RoomObjectVariable.FIGURE_EFFECT, effect);
    }

    public mouseEvent(event: RoomSpriteMouseEvent, geometry: IRoomGeometry): void
    {
        if(!this.object) return;

        let eventType: string | null = null;

        switch(event.type)
        {
            case MouseEventType.MOUSE_CLICK:
                eventType = RoomObjectMouseEvent.CLICK;
                break;
            case MouseEventType.DOUBLE_CLICK:
                eventType = RoomObjectMouseEvent.DOUBLE_CLICK;
                break;
            case MouseEventType.ROLL_OVER:
                eventType = RoomObjectMouseEvent.MOUSE_ENTER;

                if(this.object.model) this.object.model.setValue(RoomObjectVariable.FIGURE_HIGHLIGHT, 1);

                if(this.eventDispatcher) this.eventDispatcher.dispatchEvent(new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.MOUSE_BUTTON, this.object));
                break;
            case MouseEventType.ROLL_OUT:
                eventType = RoomObjectMouseEvent.MOUSE_LEAVE;

                if(this.object.model) this.object.model.setValue(RoomObjectVariable.FIGURE_HIGHLIGHT, 0);

                if(this.eventDispatcher) this.eventDispatcher.dispatchEvent(new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.MOUSE_ARROW, this.object));
                break;
        }

        if(eventType && this.eventDispatcher) this.eventDispatcher.dispatchEvent(new RoomObjectMouseEvent(eventType, this.object, event.eventId, event.altKey, event.ctrlKey, event.shiftKey, event.buttonDown));
    }

    private randomTalkingPauseStartTimestamp(): number
    {
        return 100 + (Math.random() * 200);
    }

    private randomTalkingPauseEndTimestamp(): number
    {
        return 75 + (Math.random() * 75);
    }

    private randomBlinkStartTimestamp(): number
    {
        return 4500 + (Math.random() * 1000);
    }

    private randomBlinkEndTimestamp(): number
    {
        return 50 + (Math.random() * 200);
    }
}
