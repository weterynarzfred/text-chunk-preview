import { jsonrepair } from 'jsonrepair';

import parseKeyValuePairs from "./parseKeyValuePairs.js";

function escapeHTML(htmlString) {
  return htmlString.toString()
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function parseSingleDataPair({ key, value }) {
  if (!value) return;

  const newData = {};
  newData[key] = value;
  if (newData[key].startsWith('{')) {
    try {
      const repairedData = JSON.parse(jsonrepair(newData[key]));
      newData[key] = JSON.stringify(repairedData, null, 2);
    } catch (e) { }
  }

  return newData;
}

function formatPrompt(string) {
  const splitString = string.split(/\n(Negative prompt|Steps): /, 5);

  if (splitString.length !== 5) throw ("unknown prompt format");

  const data = {
    "prompt": splitString[0],
    "negative prompt": splitString[2],
  };

  const keyValuePairString = "Steps: " + splitString[4];
  Object.assign(
    data,
    ...parseKeyValuePairs(keyValuePairString).map(parseSingleDataPair)
  );

  return "<table>" + Object.entries(data).map(([key, value]) => `<tr class="prompt-part"><td><b>${key}</b></td><td><code>${escapeHTML(value)}</code></td></tr>`).join("") + "</table>" + `<span class="png-text-chunk-key">raw parameters: </span>` + escapeHTML(string);
}

function formatString(string) {
  if (typeof string !== "string") return string;

  if (string.startsWith('{')) {
    try {
      const data = JSON.parse(jsonrepair(string));
      return "<code>" + escapeHTML(JSON.stringify(data, null, 2)) + "</code>";
    } catch (e) { }
  }

  if (string.includes("Negative prompt")) {
    try {
      const data = formatPrompt(string);
      return data;
    } catch (e) { console.error(e); }
  }

  return (escapeHTML(string));
}

export default formatString;
