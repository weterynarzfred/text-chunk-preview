import novelAiRead from "./novelAiRead";
import extractExifFromJpeg from "./extractExifFromJpeg";
import extractExifFromWebp from "./extractExifFromWebp";
import extractTextChunks from "./extractTextChunks";

function toMetadata(data, label) {
  const hasData = data && Object.values(data).length > 0;
  return hasData ? { data, label } : null;
}

/**
 * Reads the metadata stored in an image file.
 * @param {Response} imageResponse - Fetched image response.
 * @param {string} imageUrl - Image URL, its extension decides how the file is read.
 * @returns {Promise<{data: Object, label: string}|null>} Metadata and the place it was found in.
 */
export default async function readMetadata(imageResponse, imageUrl) {
  const url = imageUrl.split('?')[0].toLowerCase();

  if (url.endsWith(".jpg") || url.endsWith(".jpeg"))
    return toMetadata(await extractExifFromJpeg(imageResponse), 'EXIF');

  if (url.endsWith(".webp"))
    return toMetadata(await extractExifFromWebp(imageResponse), 'EXIF');

  if (url.endsWith(".png")) {
    const arrayBuffer = await imageResponse.arrayBuffer();
    return toMetadata(await extractTextChunks(arrayBuffer), 'tEXt')
      ?? toMetadata(await novelAiRead(imageResponse, arrayBuffer), 'alpha');
  }

  return null;
}
