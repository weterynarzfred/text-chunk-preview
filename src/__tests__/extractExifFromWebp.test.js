import extractExifFromWebp from '../extractExifFromWebp';

const bytes = string => [...Buffer.from(string, 'latin1')];
const uint32 = number => [number & 255, number >> 8 & 255, number >> 16 & 255, number >> 24 & 255];

// A TIFF block with a single ImageDescription tag.
const description = 'a prompt\0';
const tiff = [
  ...bytes('II*\0'), ...uint32(8),
  1, 0,
  0x0e, 0x01, 2, 0, ...uint32(description.length), ...uint32(26),
  ...uint32(0),
  ...bytes(description), 0,
];

function webpResponse(exif) {
  const chunks = [...bytes('WEBPEXIF'), ...uint32(exif.length), ...exif];
  const file = new Uint8Array([...bytes('RIFF'), ...uint32(chunks.length), ...chunks]);
  return { arrayBuffer: async () => file.buffer };
}

describe('extractExifFromWebp', () => {
  test('reads EXIF that starts with the Exif header', async () => {
    const exif = await extractExifFromWebp(webpResponse([...bytes('Exif\0\0'), ...tiff]));
    expect(exif.ImageDescription).toBe('a prompt');
  });

  test('reads EXIF without the header, as NovelAI writes it', async () => {
    const exif = await extractExifFromWebp(webpResponse(tiff));
    expect(exif.ImageDescription).toBe('a prompt');
  });
});
