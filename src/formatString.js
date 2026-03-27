import { jsonrepair } from 'jsonrepair';

import parseKeyValuePairs from "./parseKeyValuePairs";

/**
 * Escapes HTML special characters to prevent injection.
 */
function escapeHTML(input) {
  return input.toString()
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
  const splitString = string.split(/(\nNegative prompt|\nSteps|^AI Tags): /);

  const isJustAITags = splitString[1] === ('AI Tags');
  if (splitString.length < 5 && !isJustAITags)
    throw ("unknown prompt format");

  const data = isJustAITags ? {} : {
    "prompt": splitString[0],
    "negative prompt": splitString[2],
  };

  const keyValuePairString = isJustAITags ? "AI Tags: " + splitString[2] : "Steps: " + splitString[4];
  Object.assign(
    data,
    ...parseKeyValuePairs(keyValuePairString).map(parseSingleDataPair)
  );

  return "<table>" + Object.entries(data).map(([key, value]) => `<tr class="prompt-part"><td><b>${escapeHTML(key)}</b></td><td><code>${escapeHTML(value)}</code></td></tr>`).join("") + "</table>" + `<span class="png-text-chunk-key">raw parameters: </span>` + escapeHTML(string);
}

/**
 * Attempts to smart-format a metadata string:
 * - Prettifies JSON if valid
 * - Parses and renders prompt data as a table
 * - Falls back to escaped plain text
 */
export default function formatString(string) {
  if (typeof string !== "string") return string;

  if (string.startsWith('{')) {
    try {
      const data = JSON.parse(jsonrepair(string));
      console.log(data);

      let result = "";
      if (data.Software === "NovelAI") {
        const comment = JSON.parse(jsonrepair(data.Comment));
        result += "<code>" + escapeHTML(JSON.stringify(comment, null, 2)) + "</code><br/><br/>";
        delete data.Comment;
      }

      result += "<code>" + escapeHTML(JSON.stringify(data, null, 2)) + "</code>";
      return result;
    } catch (e) { }
  }

  if (string.includes("Negative prompt") || string.includes("AI Tags")) {
    try {
      const data = formatPrompt(string);
      return data;
    } catch (e) { console.error(e); }
  }

  return (escapeHTML(string));
}
