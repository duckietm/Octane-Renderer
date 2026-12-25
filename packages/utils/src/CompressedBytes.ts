import { Gunzip, gzipSync, inflateSync, unzlibSync, zlibSync } from 'fflate';

const GZIP_MAGIC_FIRST = 0x1F;
const GZIP_MAGIC_SECOND = 0x8B;

/** Deflates into a zlib stream: a two byte header, the deflate data and an Adler-32 of the input. */
export const deflateBytes = (bytes: Uint8Array): Uint8Array => zlibSync(bytes);

/** Inflates a zlib stream. A gzip stream is inflated too, told apart by its two leading bytes. */
export const inflateBytes = (stored: Uint8Array): Uint8Array =>
{
    if((stored[0] === GZIP_MAGIC_FIRST) && (stored[1] === GZIP_MAGIC_SECOND)) return gunzipBytes(stored);

    return unzlibSync(stored);
};

/** Inflates a deflate stream that has no header and no checksum around it. */
export const inflateRawBytes = (stored: Uint8Array): Uint8Array => inflateSync(stored);

/** Packs into a gzip stream with no timestamp in its header, so the same bytes always pack to the same stream. */
export const gzipBytes = (bytes: Uint8Array): Uint8Array => gzipSync(bytes, { mtime: 0 });

/**
 * Inflates a gzip stream. The stream is read as it comes, never by the length its trailer declares, so a
 * trailer that lies neither reserves memory nor cuts the result short. Past `maxBytes` the reading stops
 * with a RangeError instead of inflating the rest.
 */
export const gunzipBytes = (stored: Uint8Array, maxBytes: number = Number.POSITIVE_INFINITY): Uint8Array =>
{
    const parts: Uint8Array[] = [];
    let length = 0;

    const stream = new Gunzip(part =>
    {
        length += part.byteLength;

        if(length > maxBytes) throw new RangeError('The gzip stream inflates past the allowed size');

        parts.push(part);
    });

    stream.push(stored, true);

    const bytes = new Uint8Array(length);
    let offset = 0;

    for(const part of parts)
    {
        bytes.set(part, offset);
        offset += part.byteLength;
    }

    return bytes;
};
