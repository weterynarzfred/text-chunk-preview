/**
 * Decodes EXIF userComment if it exists and is encoded as a byte array.
 * Supports ASCII, Unicode (UTF-16BE), and defaults to UTF-8.
 * @param {Object} exif - Raw EXIF metadata.
 * @returns {Object} EXIF with a decoded `userComment` string, if applicable.
 */
export default function decodeUserComment(exif) {
  let userComment = exif?.userComment;

  if (!(userComment instanceof Uint8Array))
    return exif;

  const prefixBytes = userComment.slice(0, 8);
  const prefix = String.fromCharCode(...prefixBytes);
  const data = userComment.slice(8);

  switch (prefix) {
    case 'ASCII\0\0\0':
      userComment = String.fromCharCode(...data).replace(/\0/g, '').trim();
      break;
    case 'UNICODE\0':
      userComment = new TextDecoder('utf-16be').decode(new Uint8Array(data)).replace(/\0/g, '').trim();
      break;
    default:
      userComment = new TextDecoder('utf-8').decode(new Uint8Array(data)).replace(/\0/g, '').trim();
  }

  delete exif.userComment;
  exif = { userComment, ...exif };
  return exif;
}
