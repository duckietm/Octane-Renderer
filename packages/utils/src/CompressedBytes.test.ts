import { deflateRawSync, deflateSync, gunzipSync, gzipSync, inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { deflateBytes, gunzipBytes, gzipBytes, inflateBytes, inflateRawBytes } from './CompressedBytes';

// Every case is checked against Node's own zlib, in the direction the other side of the wire works:
// what it packs must be read here, and what is packed here must be read by it.

const bytesOf = (buffer: Uint8Array): number[] => Array.from(buffer);

/** Bytes that do not compress, so a long sample stays long once packed and spans several blocks. */
const noise = (length: number): Uint8Array =>
{
    const bytes = new Uint8Array(length);
    let state = 0x2545F491;

    for(let index = 0; index < length; index++)
    {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        bytes[index] = state >>> 24;
    }

    return bytes;
};

const TEXT = new TextEncoder().encode('{"name":"throne","visualization":{"layerCount":3}}'.repeat(4000));
const SAMPLES: Array<[ string, Uint8Array ]> = [
    [ 'no bytes', new Uint8Array(0) ],
    [ 'one byte', new Uint8Array([ 7 ]) ],
    [ 'repeating text', TEXT ],
    [ 'bytes that do not compress', noise(300_000) ]
];

describe('inflateBytes', () =>
{
    it.each(SAMPLES)('reads a zlib stream of %s at every level', (_name, sample) =>
    {
        for(const level of [ 0, 1, 6, 9 ])
        {
            expect(bytesOf(inflateBytes(new Uint8Array(deflateSync(sample, { level }))))).toEqual(bytesOf(sample));
        }
    });

    it.each(SAMPLES)('reads a gzip stream of %s', (_name, sample) =>
    {
        expect(bytesOf(inflateBytes(new Uint8Array(gzipSync(sample))))).toEqual(bytesOf(sample));
    });

    it('refuses a stream cut short', () =>
    {
        const packed = new Uint8Array(deflateSync(TEXT));

        expect(() => inflateBytes(packed.subarray(0, packed.byteLength - 12))).toThrow();
    });
});

describe('inflateRawBytes', () =>
{
    it.each(SAMPLES)('reads a raw deflate stream of %s', (_name, sample) =>
    {
        expect(bytesOf(inflateRawBytes(new Uint8Array(deflateRawSync(sample))))).toEqual(bytesOf(sample));
    });
});

describe('deflateBytes', () =>
{
    it.each(SAMPLES)('packs %s into a zlib stream another inflater reads', (_name, sample) =>
    {
        const packed = deflateBytes(sample);

        // CMF 0x78: deflate with a 32K window, the header of a zlib stream.
        expect(packed[0]).toBe(0x78);
        expect(bytesOf(inflateSync(packed))).toEqual(bytesOf(sample));
    });
});

describe('gzipBytes', () =>
{
    it.each(SAMPLES)('packs %s into a gzip stream another inflater reads', (_name, sample) =>
    {
        expect(bytesOf(gunzipSync(gzipBytes(sample)))).toEqual(bytesOf(sample));
    });

    it('writes no timestamp, so the same bytes pack to the same stream', () =>
    {
        const packed = gzipBytes(TEXT);

        expect(bytesOf(packed.subarray(4, 8))).toEqual([ 0, 0, 0, 0 ]);
        expect(bytesOf(gzipBytes(TEXT))).toEqual(bytesOf(packed));
    });
});

describe('gunzipBytes', () =>
{
    it.each(SAMPLES)('reads a gzip stream of %s', (_name, sample) =>
    {
        expect(bytesOf(gunzipBytes(new Uint8Array(gzipSync(sample))))).toEqual(bytesOf(sample));
    });

    it('reads the whole stream when the trailer declares fewer bytes than it holds', () =>
    {
        const packed = new Uint8Array(gzipSync(TEXT));

        new DataView(packed.buffer).setUint32(packed.byteLength - 4, 16, true);

        expect(bytesOf(gunzipBytes(packed))).toEqual(bytesOf(TEXT));
    });

    it('reserves nothing for a trailer that declares far more bytes than the stream holds', () =>
    {
        const packed = new Uint8Array(gzipSync(TEXT));

        new DataView(packed.buffer).setUint32(packed.byteLength - 4, 0xFFFFFFF0, true);

        expect(gunzipBytes(packed).byteLength).toBe(TEXT.byteLength);
    });

    it('stops past the allowed size and accepts a stream that fills it exactly', () =>
    {
        const packed = new Uint8Array(gzipSync(TEXT));

        expect(gunzipBytes(packed, TEXT.byteLength).byteLength).toBe(TEXT.byteLength);
        expect(() => gunzipBytes(packed, TEXT.byteLength - 1)).toThrow(RangeError);
    });

    it('refuses a stream cut short', () =>
    {
        const packed = new Uint8Array(gzipSync(noise(50_000)));

        expect(() => gunzipBytes(packed.subarray(0, packed.byteLength - 2000))).toThrow();
    });
});
