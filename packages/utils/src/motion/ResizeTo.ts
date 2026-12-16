import { Interval } from './Interval';

export class ResizeTo extends Interval
{
    protected _startW: number = 0;
    protected _startH: number = 0;
    protected _endW: number;
    protected _endH: number;
    protected _deltaW: number = 0;
    protected _deltaH: number = 0;

    constructor(target: HTMLElement, duration: number, endWidth: number, endHeight: number)
    {
        super(target, duration);

        this._endW = endWidth;
        this._endH = endHeight;
    }

    public start(): void
    {
        super.start();

        if(!this.target) return;

        this._startW = this.target.offsetWidth;
        this._startH = this.target.offsetHeight;
        this._deltaW = (this._endW - this._startW);
        this._deltaH = (this._endH - this._startH);
    }

    public update(progress: number): void
    {
        if(!this.target) return;

        this.target.style.width = ((this._startW + (this._deltaW * progress)) + 'px');
        this.target.style.height = ((this._startH + (this._deltaH * progress)) + 'px');
    }
}