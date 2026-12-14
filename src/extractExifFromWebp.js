import * as exifr from 'exifr';
import decodeUserComment from './decodeUserComment';

/**
 * Extracts the EXIF chunk (TIFF portion) from a WebP ArrayBuffer.
 * @param {ArrayBuffer} buffer - The raw WebP file data.
 * @returns {Uint8Array|null} The TIFF data or null if not found.
 */
function extractExifChunk(buffer) {
  const view = new DataView(buffer);
  const length = view.byteLength;

  for (let i = 12; i < length - 8;) {
    const chunkHeader = String.fromCharCode(
      view.getUint8(i),
      view.getUint8(i + 1),
      view.getUint8(i + 2),
      view.getUint8(i + 3)
    );

    const chunkSize = view.getUint32(i + 4, true);

    if (chunkHeader === 'EXIF') {
      const start = i + 8;
      const end = start + chunkSize;
      const exifData = new Uint8Array(buffer.slice(start, end));

      const isExifHeader =
        exifData[0] === 0x45 && exifData[1] === 0x78 &&
        exifData[2] === 0x69 && exifData[3] === 0x66 &&
        exifData[4] === 0x00 && exifData[5] === 0x00;

      return isExifHeader ? exifData.slice(6) : exifData; // the header is optional in WebP
    }

    i += 8 + chunkSize + (chunkSize % 2); // chunks are padded to even lengths
  }

  return null;
}

/**
 * Extracts and decodes EXIF metadata from a WebP image response.
 * @param {Response} imageResponse - The image response object.
 * @returns {Promise<Object>} Parsed metadata or an empty object.
 */
export default async function extractExifFromWebp(imageResponse) {
  const arrayBuffer = await imageResponse.arrayBuffer();

  try {
    const exifChunk = extractExifChunk(arrayBuffer);
    if (!exifChunk) return {};
    const parsed = await exifr.parse(exifChunk, { userComment: true });
    return parsed ? decodeUserComment(parsed) : {};
  } catch (error) {
    console.warn('Failed to parse EXIF from WebP:', error.message);
    return {};
  }
}
