import readMetadata from "./readMetadata";
import displayData from "./displayData";
import displaySettings from "./displaySettings";

import './style.scss';

/**
 * Initializes the metadata viewer UI and logic.
 */
async function init() {
  const url = document.location.href;

  const buttons = document.createElement('div');
  buttons.id = 'metadata-preview-buttons';
  document.body.appendChild(buttons);

  try {
    const metadata = await readMetadata(await fetch(url), url);
    if (!metadata) return;

    displaySettings();
    displayData(metadata.data, metadata.label);
  } catch (e) {
    console.warn("Couldn't fetch the image", e.message);
  }
}

init();
