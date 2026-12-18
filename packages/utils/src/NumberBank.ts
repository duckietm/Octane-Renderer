export class NumberBank
{
    private _reservedNumbers: number[] | null;
    private _freeNumbers: number[] | null;

    constructor(count: number)
    {
        if(count < 0) count = 0;

        this._reservedNumbers = [];
        this._freeNumbers = [];

        let i = 0;

        while(i < count)
        {
            this._freeNumbers.push(i);

            i++;
        }
    }

    public dispose(): void
    {
        this._reservedNumbers = null;
        this._freeNumbers = null;
    }

    /** dispose() releases both arrays; reserving or freeing after that throws, as it always has. */
    private get reserved(): number[]
    {
        if(!this._reservedNumbers) throw new Error('The number bank is disposed');

        return this._reservedNumbers;
    }

    private get free(): number[]
    {
        if(!this._freeNumbers) throw new Error('The number bank is disposed');

        return this._freeNumbers;
    }

    public reserveNumber(): number
    {
        const number = this.free.pop();

        if(number !== undefined)
        {
            this.reserved.push(number);

            return number;
        }

        return -1;
    }

    public freeNumber(number: number): void
    {
        const index = this.reserved.indexOf(number);

        if(index >= 0)
        {
            this.reserved.splice(index, 1);

            this.free.push(number);
        }
    }
}
