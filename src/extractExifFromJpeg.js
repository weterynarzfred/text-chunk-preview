import * as exifr from 'exifr';
import decodeUserComment from './decodeUserComment';

/**
 * Extracts and decodes EXIF metadata from a JPEG image response.
 * @param {Response} imageResponse - The image response object.
 * @returns {Promise<Object>} Parsed metadata, or an empty object if none found.
 */
export default async function extractExifFromJpeg(imageResponse) {
  const blob = await imageResponse.blob();

  let rawExif = null;
  try {
    rawExif = await exifr.parse(blob, { userComment: true });
  } catch (error) {
    console.warn('Failed to parse EXIF from JPEG:', error.message);
  }

  if (!rawExif) return {};
  return decodeUserComment(rawExif);
}
