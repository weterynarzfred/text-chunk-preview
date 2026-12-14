import renderData from "./renderData";

/**
 * Renders image metadata in a toggleable UI panel.
 * @param {Object} data - Key-value metadata object.
 * @param {string} label - Label for the toggle button.
 */
export default function displayData(data, label) {
  let isDataActive = false;

  const button = document.createElement('div');
  button.id = 'png-text-button';
  button.classList.add('metadata-preview-button');
  button.textContent = label;
  button.addEventListener('click', () => {
    if (isDataActive) {
      container.classList.remove('active');
      document.getElementById('metadata-preview-buttons').classList.remove('active');
      document.getElementById('png-chunks-settings')?.classList.remove('active');
    }
    else {
      container.classList.add('active');
      document.getElementById('metadata-preview-buttons').classList.add('active');
    }
    isDataActive = !isDataActive;
  });

  const container = renderData(data);
  container.id = 'png-text-chunks';

  document.getElementById('metadata-preview-buttons').appendChild(button);
  document.body.appendChild(container);
}
