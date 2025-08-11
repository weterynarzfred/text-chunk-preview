/**
 * Adapted from SD Prompts Checker by albertlast
 * MIT License: https://github.com/albertlast/SD-Prompts-Checker/blob/main/LICENSE
 * Source: https://github.com/albertlast/SD-Prompts-Checker
 */

import Pako from "pako";

/**
 * Reads one byte from the alphaData by scanning 8 bits.
 * @param {Object} alphaData - Alpha bit matrix.
 * @param {number} x - Current x position (column).
 * @param {number} y - Current y position (row).
 * @param {number} maxHeight - Maximum image height.
 * @returns {{ byte: number, x: number, y: number }}
 */
function readByte(alphaData, x, y, maxHeight) {
  let byte = 0;
  for (let i = 0; i < 8; i++) {
    byte = (byte << 1) | (alphaData[y]?.[x] || 0);
    y++;
    if (y === maxHeight) {
      x++;
      y = 0;
    }
  }
  return { byte, x, y };
}

/**
 * Extracts alpha channel bits into a 2D structure.
 * @param {ImageData} imageData - RGBA image data.
 * @param {number} width - Image width.
 * @returns {Object} alphaData[y][x] = LSB of alpha
 */
function extractAlphaBits(imageData, width) {
  const alphaData = {};
  let row = 0, col = 0;

  for (let i = 3; i < imageData.length; i += 4) {
    if (!alphaData[row]) alphaData[row] = {};
    alphaData[row][col] = imageData[i] & 1;
    col++;
    if (col === width) {
      col = 0;
      row++;
    }
  }

  return alphaData;
}

/**
 * Reads a sequence of bytes from alphaData.
 * @param {number} count - Number of bytes to read.
 * @param {Object} alphaData - Alpha bit matrix.
 * @param {number} x - Starting x.
 * @param {number} y - Starting y.
 * @param {number} maxHeight - Image height.
 * @returns {{ bytes: Uint8Array, x: number, y: number }}
 */
function readBytes(count, alphaData, x, y, maxHeight) {
  const result = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    const { byte, x: nextX, y: nextY } = readByte(alphaData, x, y, maxHeight);
    result[i] = byte;
    x = nextX;
    y = nextY;
  }
  return { bytes: result, x, y };
}

/**
 * Attempts to read hidden metadata embedded in the alpha channel of a PNG.
 * @param {Response} imageResponse - Fetched image.
 * @param {ArrayBuffer} arrayBuffer - Raw image data.
 * @returns {Promise<Object|undefined>}
 */
export default async function novelAiRead(imageResponse, arrayBuffer) {
  const byteArray = new Uint8Array(arrayBuffer);
  const contentType = imageResponse.headers.get("Content-Type");
  const blob = new Blob([byteArray], { type: contentType });
  const bitmap = await createImageBitmap(blob);

  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0);
  const imageData = ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;

  const alphaData = extractAlphaBits(imageData, bitmap.width);

  let x = 0, y = 0;
  const maxHeight = bitmap.height;

  const magic = "stealth_pngcomp";
  const {
    bytes: magicBytes,
    x: magicX,
    y: magicY
  } = readBytes(magic.length, alphaData, x, y, maxHeight);
  const magicStr = String.fromCharCode(...magicBytes);

  if (magicStr !== magic) return;

  const {
    bytes: sizeBytes,
    x: dataX,
    y: dataY
  } = readBytes(4, alphaData, magicX, magicY, maxHeight);
  const dataLength = new DataView(sizeBytes.buffer).getInt32(0, false) / 8;

  const {
    bytes: payload
  } = readBytes(dataLength, alphaData, dataX, dataY, maxHeight);

  const decompressed = Pako.ungzip(payload);
  const decoded = new TextDecoder().decode(decompressed);
  return { "alpha layer": decoded };
}
