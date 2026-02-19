import novelAiRead from "./novelAiRead";
import extractExifFromJpeg from "./extractExifFromJpeg";
import extractExifFromWebp from "./extractExifFromWebp";
import extractTextChunks from "./extractTextChunks";
import displayData from "./displayData";
import displaySettings from "./displaySettings";

import './style.scss';

/**
 * Displays extracted metadata if available.
 * @param {Object} data - Metadata object.
 * @param {string} label - Label to display on the button
 * @returns {boolean} Whether any data was displayed.
 */
function tryDisplay(data, label) {
  const hasData = data && Object.values(data).length > 0;
  if (hasData) {
    displaySettings();
    displayData(data, label);
  }
  return hasData;
}

/**
 * Handles metadata extraction based on image type.
 * @param {Response} imageResponse - Fetched image response.
 * @param {string} url - Image URL.
 */
async function handleImageMetadata(imageResponse, url) {
  if (url.endsWith(".jpg") || url.endsWith(".jpeg")) {
    const exif = await extractExifFromJpeg(imageResponse);
    return tryDisplay(exif, 'EXIF');
  }

  if (url.endsWith(".webp")) {
    const exif = await extractExifFromWebp(imageResponse);
    return tryDisplay(exif, 'EXIF');
  }

  if (url.endsWith(".png")) {
    const arrayBuffer = await imageResponse.arrayBuffer();
    const chunks = await extractTextChunks(arrayBuffer);
    if (tryDisplay(chunks, 'tEXt')) return true;

    const data = await novelAiRead(imageResponse, arrayBuffer);
    return tryDisplay(data, 'alpha');
  }

  return false;
}

/**
 * Initializes the metadata viewer UI and logic.
 */
async function init() {
  const url = document.location.href.split('?')[0].toLowerCase();

  const buttons = document.createElement('div');
  buttons.id = 'metadata-preview-buttons';
  document.body.appendChild(buttons);

  try {
    const imageResponse = await fetch(document.location.href);
    await handleImageMetadata(imageResponse, url);
  } catch (e) {
    console.warn("Couldn't fetch the image", e.message);
  }
}

init();
