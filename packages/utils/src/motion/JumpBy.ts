import { Interval } from './Interval';

export class JumpBy extends Interval
{
    protected _startX: number = 0;
    protected _startY: number = 0;
    protected _deltaX: number;
    protected _deltaY: number;
    protected _height: number;
    protected _numJumps: number;

    constructor(target: HTMLElement, duration: number, deltaX: number, deltaY: number, height: number, numJumps: number)
    {
        super(target, duration);

        this._deltaX = deltaX;
        this._deltaY = deltaY;
        this._height = -(height);
        this._numJumps = numJumps;
    }

    public start(): void
    {
        super.start();

        if(!this.target) return;

        this._startX = this.target.offsetLeft;
        this._startY = this.target.offsetTop;
    }

    public update(progress: number): void
    {
        super.update(progress);

        if(!this.target) return;

        this.target.style.left = ((this._startX + (this._deltaX * progress)) + 'px');
        this.target.style.top = (((this._startY + (this._height * Math.abs(Math.sin(((progress * Math.PI) * this._numJumps))))) + (this._deltaY * progress)) + 'px');
    }
}