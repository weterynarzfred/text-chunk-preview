import pako from 'pako';

/**
 * Parses a tEXt chunk and adds it to the result.
 */
function parseTextChunk(buffer, position, length, textChunks) {
  const chunkData = new Uint8Array(buffer, position, length);
  const decoded = new TextDecoder().decode(chunkData);
  const separatorIndex = decoded.indexOf('\x00');
  if (separatorIndex === -1) return;

  const keyword = decoded.slice(0, separatorIndex);
  const value = decoded.slice(separatorIndex + 1);
  textChunks[keyword] = value;
}

/**
 * Parses an iTXt chunk and adds it to the result.
 */
function parseInternationalTextChunk(buffer, position, length, textChunks) {
  const chunkData = new Uint8Array(buffer, position, length);
  let offset = 0;

  const keywordEnd = chunkData.indexOf(0, offset);
  if (keywordEnd === -1) return;

  const keyword = new TextDecoder().decode(chunkData.slice(offset, keywordEnd));
  offset = keywordEnd + 1;

  const compressionFlag = chunkData[offset];
  offset += 2; // skip compression flag + compression method

  const langTagEnd = chunkData.indexOf(0, offset);
  if (langTagEnd === -1) return;
  offset = langTagEnd + 1;

  const translatedKeywordEnd = chunkData.indexOf(0, offset);
  if (translatedKeywordEnd === -1) return;
  offset = translatedKeywordEnd + 1;

  const remaining = chunkData.slice(offset);
  const decoded = compressionFlag
    ? new TextDecoder().decode(pako.inflate(remaining))
    : new TextDecoder().decode(remaining);

  textChunks[keyword] = decoded;
}

/**
 * Extracts key-value metadata pairs from PNG tEXt and iTXt chunks.
 * @param {ArrayBuffer} arrayBuffer - The raw PNG file.
 * @returns {Promise<Object>} A dictionary of extracted metadata.
 */
export default async function extractTextChunks(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  const textChunks = {};
  let position = 8; // Skip PNG signature

  while (position < view.byteLength) {
    const length = view.getUint32(position);
    const type = String.fromCharCode(
      view.getUint8(position + 4),
      view.getUint8(position + 5),
      view.getUint8(position + 6),
      view.getUint8(position + 7)
    );

    const chunkStart = position + 8;

    if (type === 'tEXt') {
      parseTextChunk(arrayBuffer, chunkStart, length, textChunks);
    } else if (type === 'iTXt') {
      parseInternationalTextChunk(arrayBuffer, chunkStart, length, textChunks);
    }

    position += 8 + length + 4; // chunk header + data + CRC
  }

  return textChunks;
}
