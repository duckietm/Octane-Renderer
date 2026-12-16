import { Motion } from './Motion';

export class Combo extends Motion
{
    private _runningMotions: Motion[];
    private _removedMotions: Motion[];

    constructor(...motions: Motion[])
    {
        super((motions && motions.length) ? motions[0].target : null);

        this._runningMotions = [];
        this._removedMotions = [];

        for(const motion of motions) this._runningMotions.push(motion);
    }

    public start(): void
    {
        super.start();

        for(const motion of this._runningMotions) motion.start();
    }

    public tick(time: number): void
    {
        super.tick(time);

        while(this._removedMotions.length)
        {
            const motion = this._removedMotions.pop();

            if(!motion) continue;

            const index = this._runningMotions.indexOf(motion);

            if(index > -1) this._runningMotions.splice(index, 1);

            if(motion.running) motion.stop();
        }

        for(const motion of this._runningMotions)
        {
            if(motion.running) motion.tick(time);

            if(motion.complete) this._removedMotions.push(motion);
        }

        if(this._runningMotions.length > 0)
        {
            for(const motion of this._runningMotions)
            {
                this._target = motion.target;

                if(this._target) break;
            }

            this._complete = false;
        }
        else
        {
            this._complete = true;
        }
    }
}