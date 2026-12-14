import formatString from "./formatString";

/**
 * Renders image metadata as a list of formatted entries.
 * @param {Object} data - Key-value metadata object.
 * @returns {HTMLDivElement}
 */
export default function renderData(data) {
  const container = document.createElement('div');
  for (const dataKey in data) {
    const dataElement = document.createElement('div');
    dataElement.classList.add('png-text-chunk');

    const keyElement = document.createElement('span');
    keyElement.classList.add('png-text-chunk-key');
    keyElement.textContent = `${dataKey}:`;

    const valueElement = document.createElement('span');
    valueElement.classList.add('png-text-chunk-value');
    valueElement.innerHTML = formatString(data[dataKey]);

    dataElement.appendChild(keyElement);
    dataElement.appendChild(document.createTextNode(' '));
    dataElement.appendChild(valueElement);
    container.appendChild(dataElement);
  }

  return container;
}
